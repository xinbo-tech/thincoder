/**
 * md.mjs — safe CommonMark 0.31.2 → HTML renderer shared by VSC, Desktop and Server WebUI.
 *
 * The self-contained parser produces an AST first. This module is the only HTML
 * emitter: untrusted text and raw HTML nodes are escaped, URLs pass a scheme
 * allowlist, and fenced code is escaped/tokenized by highlight.mjs.
 * GFM additions: tables, task items and strikethrough. No third-party code.
 */

import { parseMarkdown, parseMarkdownInline } from "./commonmark.mjs"
import { highlight, normalizeLang } from "./highlight.mjs"

/** Restrict URL schemes to ones that cannot run script. Entity decoding has
 *  already happened in the parser; remove controls for scheme detection so
 *  embedded whitespace cannot disguise javascript:/data:/vbscript:/file:. */
function safeUrl(url) {
  const value = String(url ?? "").trim()
  if (!value) return ""
  const schemeProbe = value.replace(/[\u0000-\u0020\u007f]/g, "")
  const match = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.exec(schemeProbe)
  if (match && !["http", "https", "mailto"].includes(match[0].slice(0, -1).toLowerCase())) return "#"
  return value
}

function plainText(nodes) {
  let out = ""
  for (const node of nodes ?? []) {
    if (node.literal != null && node.type !== "html") out += node.literal
    if (node.type === "softbreak" || node.type === "linebreak") out += "\n"
    out += plainText(node.children)
  }
  return out
}

function renderInlines(nodes) {
  let out = ""
  for (const node of nodes ?? []) {
    switch (node.type) {
      case "text": out += esc(node.literal); break
      case "softbreak": out += "\n"; break
      case "linebreak": out += "<br>\n"; break
      case "code": out += `<code>${esc(node.literal)}</code>`; break
      case "html": out += esc(node.literal); break
      case "emphasis": out += `<em>${renderInlines(node.children)}</em>`; break
      case "strong": out += `<strong>${renderInlines(node.children)}</strong>`; break
      case "strikethrough": out += `<s>${renderInlines(node.children)}</s>`; break
      case "link": {
        const title = node.title == null ? "" : ` title="${esc(node.title)}"`
        out += `<a href="${esc(safeUrl(node.destination))}"${title}>${renderInlines(node.children)}</a>`
        break
      }
      case "image": {
        const title = node.title == null ? "" : ` title="${esc(node.title)}"`
        out += `<img src="${esc(safeUrl(node.destination))}" alt="${esc(plainText(node.children))}"${title}>`
        break
      }
      default: throw new Error(`Unknown Markdown inline node: ${node.type}`)
    }
  }
  return out
}

function renderCode(node) {
  const language = node.fenced ? node.info.split(/[ \t\r\n]+/)[0] : ""
  const label = language ? `<span class="code-lang">${esc(language)}</span>` : ""
  const literal = node.literal.endsWith("\n") ? node.literal.slice(0, -1) : node.literal
  return `<pre class="code-block">${label}<code>${highlight(literal, normalizeLang(language))}</code></pre>`
}

function renderTable(node) {
  const alignAttr = (index) => node.align[index] ? ` style="text-align:${node.align[index]}"` : ""
  let html = '<div class="table-wrap"><table><thead><tr>'
  html += node.header.map((cell, i) => `<th${alignAttr(i)}>${renderInlines(cell)}</th>`).join("")
  html += "</tr></thead><tbody>"
  for (const row of node.rows) {
    html += "<tr>" + row.map((cell, i) => `<td${alignAttr(i)}>${renderInlines(cell)}</td>`).join("") + "</tr>"
  }
  return html + "</tbody></table></div>"
}

function renderItem(item, tight) {
  const checkbox = item.task == null ? "" : `<input type="checkbox" disabled${item.task ? " checked" : ""} class="task-check">`
  let body = ""
  for (const child of item.children) {
    if (tight && child.type === "paragraph") body += renderInlines(child.children)
    else {
      if (body && !body.endsWith("\n")) body += "\n"
      body += renderBlocks([child])
    }
  }
  return `<li>${checkbox}${body}</li>`
}

function renderBlocks(nodes) {
  let out = ""
  for (const node of nodes ?? []) {
    switch (node.type) {
      case "paragraph": out += `<p>${renderInlines(node.children)}</p>`; break
      case "heading": out += `<h${node.level}>${renderInlines(node.children)}</h${node.level}>`; break
      case "thematic_break": out += "<hr>"; break
      case "code_block": out += renderCode(node); break
      case "html_block": {
        const literal = node.literal.replace(/\n$/, "")
        out += `<p>${esc(literal).replace(/\n/g, "<br>")}</p>`
        break
      }
      case "block_quote": out += `<blockquote>${renderBlocks(node.children)}</blockquote>`; break
      case "list": {
        const tag = node.ordered ? "ol" : "ul"
        const start = node.ordered && node.start !== 1 ? ` start="${node.start}"` : ""
        out += `<${tag}${start}>`
        for (const item of node.items) out += renderItem(item, node.tight)
        out += `</${tag}>`
        break
      }
      case "table": out += renderTable(node); break
      default: throw new Error(`Unknown Markdown block node: ${node.type}`)
    }
  }
  return out
}

/** Full safe Markdown → HTML. */
export function md(raw, _depth = 0) {
  if (!raw) return ""
  return renderBlocks(parseMarkdown(String(raw)).children)
}

/** Inline-only safe rendering; never adds a paragraph wrapper. */
export function mdInline(value) {
  return renderInlines(parseMarkdownInline(String(value ?? "").replace(/\r\n?/g, "\n")))
}

/** HTML-escape the characters that matter in text and attribute contexts. */
export function esc(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}
