/**
 * commonmark-inlines.mjs — CommonMark inline constructs and delimiter processing.
 * Internal implementation module; block parsing stays in commonmark-blocks.mjs.
 */

import { ASCII_PUNCT, decodeEntityAt, normalizeLabel, parseDestinationTitle } from "./commonmark-shared.mjs"

const UNICODE_SPACE = /\s/u
const UNICODE_PUNCT = /[\p{P}\p{S}]/u

function flanking(text, start, length, ch) {
  const before = start ? text[start - 1] : "\n"
  const after = text[start + length] || "\n"
  const beforeWs = UNICODE_SPACE.test(before), afterWs = UNICODE_SPACE.test(after)
  const beforeP = UNICODE_PUNCT.test(before), afterP = UNICODE_PUNCT.test(after)
  const left = !afterWs && (!afterP || beforeWs || beforeP)
  const right = !beforeWs && (!beforeP || afterWs || afterP)
  return ch === "_" ? { canOpen: left && (!right || beforeP), canClose: right && (!left || afterP) } : { canOpen: left, canClose: right }
}

function angleConstruct(text, at) {
  const tail = text.slice(at)
  let m = /^<([A-Za-z][A-Za-z0-9+.-]{1,31}:[^<>\s]*)>/.exec(tail)
  if (m) return { type: "link", raw: m[0], destination: m[1], label: m[1] }
  m = /^<([A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*)>/.exec(tail)
  if (m) return { type: "link", raw: m[0], destination: `mailto:${m[1]}`, label: m[1] }
  if (tail.startsWith("<!-->")) return { type: "html", raw: "<!-->" }
  if (tail.startsWith("<!--->")) return { type: "html", raw: "<!--->" }
  if (tail.startsWith("<!--")) {
    const close = tail.indexOf("-->", 4)
    if (close < 0) return null
    const body = tail.slice(4, close)
    if (body.startsWith(">") || body.startsWith("->") || body.endsWith("-") || body.includes("<!--")) return null
    return { type: "html", raw: tail.slice(0, close + 3) }
  }
  m = /^(?:<\?[\s\S]*?\?>|<![A-Za-z][^>]*>|<!\[CDATA\[[\s\S]*?\]\]>|<[A-Za-z][A-Za-z0-9-]*(?:\s+[A-Za-z_:][A-Za-z0-9_.:-]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?>|<\/[A-Za-z][A-Za-z0-9-]*\s*>)/.exec(tail)
  return m ? { type: "html", raw: m[0] } : null
}

/** Closing run for a code span opened at `open` with a run of `n` backticks — CommonMark requires
 *  the closing run to be EXACTLY as long (`a ``b``` opens with two, so the later three do not close
 *  it; the extra backtick stays text), so a naive `indexOf` closes on a run the main scan rejects.
 *  ONE implementation, two callers (`bracketPairs`' pre-scan and `parseInlines`): two copies of
 *  this judgement drifted apart before. */
function codeSpanClose(text, open, n) {
  const run = "`".repeat(n)
  let close = text.indexOf(run, open + n)
  while (close >= 0) {
    let before = close - 1; while (before >= open + n && text[before] === "`") before--
    let after = close + n; while (text[after] === "`") after++
    if (before < close && after === close + n) return close
    close = text.indexOf(run, after)
  }
  return -1
}

/** Pair brackets once with the same escape/code/angle skip rules as the parser.
 *  A stack preserves nested pairs; unmatched opens and closes simply have no entry.
 *
 *  STEPPING INVARIANT: every branch here must advance by the same amount as the matching branch
 *  of `parseInlines` — a literal backtick run whole (`n`), a construct by its own length. Two
 *  diverging steppings shipped two separate lost-link defects, so the code-span branch consumes
 *  the FAILED run too instead of falling through into it.
 *  The `\` branch advances 2 where the main scan advances 1 for a non-punctuation target; that
 *  divergence cannot manifest — `[`, `]` and a backtick are all in `ASCII_PUNCT`, so the extra
 *  character this scan skips is never one it would otherwise react to. */
function bracketPairs(text) {
  const pairs = new Map(), stack = []
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\\") { i++; continue }
    if (text[i] === "`") {
      let n = 1; while (text[i + n] === "`") n++
      const close = codeSpanClose(text, i, n)
      if (close >= 0) { i = close + n - 1; continue }
      // No valid close: the run is literal text, and both scans must step over ALL of it. The
      // main scan does (`i += n`); falling through here re-enters the SAME run at i+1, where n
      // now counts to 1 and `codeSpanClose` takes the lone trailing backtick as the close,
      // swallowing everything to end of text — a genuine bracket pair inside the run is then
      // NEVER registered (that is how `` ``foo [bar](baz) qux` `` lost its link).
      i += n - 1; continue
    }
    if (text[i] === "<") {
      const angle = angleConstruct(text, i)
      if (angle) { i += angle.raw.length - 1; continue }
    }
    if (text[i] === "[") stack.push(i)
    if (text[i] === "]" && stack.length) pairs.set(stack.pop(), i)
  }
  return pairs
}

function containsLink(nodes) {
  return nodes.some((node) => node.type === "link" || containsLink(node.children ?? []))
}

/** Reference definitions live in a caller-supplied map. Asking by truthiness picks up
 *  `Object.prototype` members, so `[constructor]` / `[__proto__]` became links whenever the caller
 *  passed a plain object (the parser's own default included). Ask for an OWN property. */
function lookupRef(refs, key) {
  return refs && Object.hasOwn(refs, key) ? refs[key] : undefined
}

function parseInlineLinkTail(text, close, refs, allowShortcut = true, labelText = "", parenCache) {
  let at = close + 1
  if (text[at] === "(" && at < parenCache.noCloseAfter) {
    let i = at + 1, depth = 0, quote = null, angle = false, sawAnyClose = false
    while (i < text.length) {
      const c = text[i]
      // Cache invariant: `sawAnyClose` must mean "a `)` exists in the remaining text" — NOT
      // "a `)` closed a destination here". The angle/quote states are position-DEPENDENT: a `)`
      // consumed inside them is still a `)` for any LATER opening position (its scan restarts
      // without that `<`/quote). Recording it before the skip branches is what keeps
      // `noCloseAfter` sound. Escapes stay excluded — every scan skips `\\)` alike, so it can
      // never become a close for anyone.
      if (c === ")") sawAnyClose = true
      if (c === "\\") { i += 2; continue }
      if (angle) { if (c === ">") angle = false; i++; continue }
      if (c === "<" && depth === 0 && !quote) { angle = true; i++; continue }
      if (quote) { if (c === quote) quote = null; i++; continue }
      if (c === '"' || c === "'") { quote = c; i++; continue }
      if (c === "(") depth++
      if (c === ")") {
        if (depth === 0) {
          const parsed = parseDestinationTitle(text.slice(at + 1, i))
          if (parsed) return { ...parsed, end: i + 1 }
          break
        }
        depth--
      }
      i++
    }
    // Only a suffix with no ')' at all is reusable by later opening positions.
    // A nested close can be an outer close for a later link, so do not cache that case.
    if (!sawAnyClose) parenCache.noCloseAfter = Math.min(parenCache.noCloseAfter, at)
  }
  if (text[at] === "[") {
    const end = text.indexOf("]", at + 1)
    if (end < 0) return null
    const label = text.slice(at + 1, end) || labelText
    const ref = lookupRef(refs, normalizeLabel(label))
    return ref ? { ...ref, end: end + 1 } : null
  }
  if (!allowShortcut) return null
  const ref = lookupRef(refs, normalizeLabel(labelText))
  return ref ? { ...ref, end: close + 1 } : null
}

function processDelimiters(nodes, delimiters) {
  // Failed searches stay valid: later matches only deactivate openers, never create one.
  // Cache by every closer property used by the opener predicate and resume at the new suffix.
  const failedBefore = new Map()
  const delimiterByNode = new Map(delimiters.map((d) => [d.node, d]))
  let closerPos = 0
  while (closerPos < delimiters.length) {
    const closer = delimiters[closerPos]
    if (!closer.active || !closer.canClose || closer.remaining <= 0) { closerPos++; continue }
    const key = `${closer.ch}:${closer.canOpen ? 1 : 0}:${closer.original % 3}`
    const lower = failedBefore.get(key) ?? 0
    let opener = null, openerPos = -1
    for (let p = closerPos - 1; p >= lower; p--) {
      const d = delimiters[p]
      if (!d.active || !d.canOpen || d.ch !== closer.ch || d.remaining <= 0 || d.index >= closer.index) continue
      if ((closer.canOpen || d.canClose) && (d.original + closer.original) % 3 === 0 && (d.original % 3 !== 0 || closer.original % 3 !== 0)) continue
      opener = d; openerPos = p; break
    }
    if (!opener) {
      failedBefore.set(key, closerPos)
      closerPos++
      continue
    }
    const use = closer.ch === "~" ? 2 : opener.remaining >= 2 && closer.remaining >= 2 ? 2 : 1
    const between = nodes.slice(opener.index + 1, closer.index)
    const wrap = { type: use === 2 ? (closer.ch === "~" ? "strikethrough" : "strong") : "emphasis", children: between }
    opener.remaining -= use; closer.remaining -= use
    const replacement = []
    if (opener.remaining) replacement.push(opener.node)
    replacement.push(wrap)
    if (closer.remaining) replacement.push(closer.node)
    nodes.splice(opener.index, closer.index - opener.index + 1, ...replacement)
    opener.node.literal = opener.ch.repeat(opener.remaining)
    closer.node.literal = closer.ch.repeat(closer.remaining)
    for (let p = openerPos + 1; p < closerPos; p++) {
      const d = delimiters[p]
      if (d.index > opener.index && d.index < closer.index) d.active = false
    }
    if (!opener.remaining) opener.active = false
    if (!closer.remaining) closer.active = false
    let index = 0
    for (const node of nodes) {
      const delimiter = delimiterByNode.get(node)
      if (delimiter) delimiter.index = index
      index++
    }
  }
  return nodes
}

export function parseInlines(source, refs = Object.create(null), options = {}) {
  const text = String(source ?? "")
  const nodes = [], delimiters = []
  const pairs = bracketPairs(text), parenCache = { noCloseAfter: Infinity }
  let plain = ""
  const flush = () => { if (plain) { nodes.push({ type: "text", literal: plain }); plain = "" } }
  const push = (node) => { flush(); nodes.push(node) }
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === "\\") {
      if (text[i + 1] === "\n") {
        push({ type: "linebreak" }); i += 2
        while (text[i] === " " || text[i] === "\t") i++
        continue
      }
      if (i + 1 < text.length && ASCII_PUNCT.test(text[i + 1])) { plain += text[i + 1]; i += 2; continue }
      plain += ch; i++; continue
    }
    if (ch === "&") {
      const e = decodeEntityAt(text, i)
      if (e) { plain += e.text; i += e.length; continue }
    }
    if (ch === "`") {
      let n = 1; while (text[i + n] === "`") n++
      const close = codeSpanClose(text, i, n)
      if (close >= 0) {
        let literal = text.slice(i + n, close).replace(/[\n\r]+/g, " ")
        if (literal.length >= 2 && literal.startsWith(" ") && literal.endsWith(" ") && /[^ ]/.test(literal)) literal = literal.slice(1, -1)
        push({ type: "code", literal }); i = close + n; continue
      }
      plain += "`".repeat(n); i += n; continue
    }
    if (ch === "<") {
      const angle = angleConstruct(text, i)
      if (angle?.type === "link") {
        push({ type: "link", destination: angle.destination, title: null, children: [{ type: "text", literal: angle.label }], autolink: true })
        i += angle.raw.length; continue
      }
      if (angle) { push({ type: "html", literal: angle.raw }); i += angle.raw.length; continue }
    }
    if ((ch === "!" && text[i + 1] === "[") || ch === "[") {
      const image = ch === "!", open = image ? i + 1 : i, close = pairs.get(open) ?? -1
      if (close >= 0) {
        const label = text.slice(open + 1, close)
        const tail = parseInlineLinkTail(text, close, refs, true, label, parenCache)
        if (tail) {
          const children = parseInlines(label, refs, options)
          if (!image && containsLink(children)) { plain += ch; i++; continue }
          push({ type: image ? "image" : "link", destination: tail.destination, title: tail.title, children })
          i = tail.end; continue
        }
      }
    }
    if (ch === "*" || ch === "_" || (ch === "~" && options.gfm !== false && text[i + 1] === "~")) {
      let n = 1; while (text[i + n] === ch) n++
      if (ch === "~" && n < 2) { plain += ch; i++; continue }
      flush()
      const flags = flanking(text, i, n, ch)
      const node = { type: "text", literal: ch.repeat(n) }
      nodes.push(node)
      delimiters.push({ node, index: nodes.length - 1, ch, original: n, remaining: n, canOpen: ch === "~" ? n === 2 && flags.canOpen : flags.canOpen, canClose: ch === "~" ? n === 2 && flags.canClose : flags.canClose, active: true })
      i += n; continue
    }
    if (ch === "\n") {
      flush()
      const prev = nodes.at(-1)
      if (prev?.type === "text" && / {2,}$/.test(prev.literal)) {
        prev.literal = prev.literal.replace(/ +$/, "")
        nodes.push({ type: "linebreak" })
      } else {
        if (prev?.type === "text") prev.literal = prev.literal.replace(/ +$/, "")
        nodes.push({ type: "softbreak" })
      }
      i++; while (text[i] === " " || text[i] === "\t") i++
      continue
    }
    plain += ch; i++
  }
  flush()
  return processDelimiters(nodes, delimiters)
}
