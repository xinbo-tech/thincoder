/**
 * commonmark-shared.mjs — shared CommonMark text, entity and destination helpers.
 * Internal implementation module; HTML safety remains the caller's responsibility.
 */

export const ASCII_PUNCT = /[!-/:-@[-`{-~]/

const ENTITIES = Object.freeze({
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", copy: "©", Auml: "Ä", auml: "ä", Ouml: "Ö", ouml: "ö", Uuml: "Ü", uuml: "ü",
  Dcaron: "Ď", HilbertSpace: "ℋ", DifferentialD: "ⅆ", ClockwiseContourIntegral: "∲", ngE: "≧̸", frac34: "¾", frac12: "½", frac14: "¼",
  reg: "®", trade: "™", hellip: "…", mdash: "—", ndash: "–", laquo: "«", raquo: "»", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  times: "×", divide: "÷", plusmn: "±", middot: "·", bull: "•", dagger: "†", Dagger: "‡", permil: "‰", prime: "′", Prime: "″",
  euro: "€", pound: "£", yen: "¥", cent: "¢", curren: "¤", sect: "§", para: "¶", micro: "µ", deg: "°", sup1: "¹", sup2: "²", sup3: "³",
  agrave: "à", aacute: "á", acirc: "â", atilde: "ã", aring: "å", aelig: "æ", ccedil: "ç", egrave: "è", eacute: "é", ecirc: "ê", euml: "ë",
  igrave: "ì", iacute: "í", icirc: "î", iuml: "ï", ntilde: "ñ", ograve: "ò", oacute: "ó", ocirc: "ô", otilde: "õ", oslash: "ø",
  ugrave: "ù", uacute: "ú", ucirc: "û", yacute: "ý", yuml: "ÿ", Agrave: "À", Aacute: "Á", Acirc: "Â", Atilde: "Ã", Aring: "Å", AElig: "Æ",
  Ccedil: "Ç", Egrave: "È", Eacute: "É", Ecirc: "Ê", Euml: "Ë", Igrave: "Ì", Iacute: "Í", Icirc: "Î", Iuml: "Ï", Ntilde: "Ñ",
  Ograve: "Ò", Oacute: "Ó", Ocirc: "Ô", Otilde: "Õ", Oslash: "Ø", Ugrave: "Ù", Uacute: "Ú", Ucirc: "Û", Yacute: "Ý", szlig: "ß",
  larr: "←", uarr: "↑", rarr: "→", darr: "↓", harr: "↔", crarr: "↵", lArr: "⇐", uArr: "⇑", rArr: "⇒", dArr: "⇓", hArr: "⇔",
  forall: "∀", part: "∂", exist: "∃", empty: "∅", nabla: "∇", isin: "∈", notin: "∉", ni: "∋", prod: "∏", sum: "∑", minus: "−",
  lowast: "∗", radic: "√", prop: "∝", infin: "∞", ang: "∠", and: "∧", or: "∨", cap: "∩", cup: "∪", int: "∫", there4: "∴",
  sim: "∼", cong: "≅", asymp: "≈", ne: "≠", equiv: "≡", le: "≤", ge: "≥", sub: "⊂", sup: "⊃", nsub: "⊄", sube: "⊆", supe: "⊇",
  oplus: "⊕", otimes: "⊗", perp: "⊥", sdot: "⋅", lceil: "⌈", rceil: "⌉", lfloor: "⌊", rfloor: "⌋", lang: "〈", rang: "〉", loz: "◊", spades: "♠", clubs: "♣", hearts: "♥", diams: "♦",
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", omicron: "ο", pi: "π", rho: "ρ", sigmaf: "ς", sigma: "σ", tau: "τ", upsilon: "υ", phi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Alpha: "Α", Beta: "Β", Gamma: "Γ", Delta: "Δ", Epsilon: "Ε", Zeta: "Ζ", Eta: "Η", Theta: "Θ", Iota: "Ι", Kappa: "Κ", Lambda: "Λ", Mu: "Μ", Nu: "Ν", Xi: "Ξ", Omicron: "Ο", Pi: "Π", Rho: "Ρ", Sigma: "Σ", Tau: "Τ", Upsilon: "Υ", Phi: "Φ", Chi: "Χ", Psi: "Ψ", Omega: "Ω",
})

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
export const normalizeLabel = (s) => String(s).trim().replace(/[ \t\r\n]+/g, " ").toUpperCase().toLowerCase().replace(/ß/g, "ss")

export function decodeEntityAt(text, at) {
  const m = /^&(?:#([0-9]{1,7})|#[xX]([0-9a-fA-F]{1,6})|([A-Za-z][A-Za-z0-9]{1,47}));/.exec(text.slice(at))
  if (!m) return null
  if (m[3]) {
    if (!Object.hasOwn(ENTITIES, m[3])) return null
    return { text: ENTITIES[m[3]], length: m[0].length }
  }
  const n = Number.parseInt(m[1] ? m[1] : m[2], m[1] ? 10 : 16)
  const valid = n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff)
  return { text: valid ? String.fromCodePoint(n) : "\ufffd", length: m[0].length }
}

export function decodeText(s) {
  let out = ""
  for (let i = 0; i < s.length;) {
    if (s[i] === "\\" && i + 1 < s.length && ASCII_PUNCT.test(s[i + 1])) { out += s[i + 1]; i += 2; continue }
    if (s[i] === "&") {
      const e = decodeEntityAt(s, i)
      if (e) { out += e.text; i += e.length; continue }
    }
    out += s[i++]
  }
  return out
}

export function parseDestinationTitle(text) {
  let s = text.trim(), destination = "", title = null
  if (s.startsWith("<")) {
    let i = 1
    while (i < s.length && s[i] !== ">" && s[i] !== "\n") {
      if (s[i] === "\\" && i + 1 < s.length) i++
      i++
    }
    if (i >= s.length || s[i] !== ">") return null
    destination = s.slice(1, i)
    const rest = s.slice(i + 1)
    if (rest && !/^[ \t\r\n]/.test(rest)) return null
    s = rest.trim()
  } else {
    let i = 0, depth = 0
    while (i < s.length) {
      const c = s[i]
      if (c === "\\" && i + 1 < s.length) { i += 2; continue }
      if (/[ \t\r\n]/.test(c)) break
      if (c === "(") depth++
      if (c === ")") { if (depth === 0) break; depth-- }
      i++
    }
    if (depth !== 0) return null
    destination = s.slice(0, i)
    const rest = s.slice(i)
    if (rest && !/^[ \t\r\n]/.test(rest)) return null
    s = rest.trim()
  }
  if (s) {
    const open = s[0], close = open === "(" ? ")" : open
    if (!(open === '"' || open === "'" || open === "(") || !s.endsWith(close)) return null
    const inner = s.slice(1, -1)
    if (open !== "(" && new RegExp(`(?<!\\\\)\\${open}`).test(inner)) return null
    title = decodeText(inner)
  }
  return { destination: decodeText(destination), title }
}

export { esc as escapeHtml }
