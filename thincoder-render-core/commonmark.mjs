/**
 * commonmark.mjs — self-contained CommonMark 0.31.2 document AST facade.
 * No dependencies outside the project; callers choose their own safe renderer.
 */

import { parseBlocks } from "./commonmark-blocks.mjs"
import { parseInlines } from "./commonmark-inlines.mjs"

export function parseMarkdown(raw, options = {}) {
  const text = String(raw ?? "").replace(/\r\n?/g, "\n").replace(/\0/g, "\ufffd")
  const references = Object.create(null)
  const lines = text.split("\n")
  if (lines.at(-1) === "") lines.pop()
  const children = parseBlocks(lines, references, options)
  const resolve = (nodes) => {
    for (const node of nodes) {
      if (node.type === "paragraph" || node.type === "heading") {
        node.children = parseInlines(node.literal, references, options)
        delete node.literal
      } else if (node.type === "table") {
        node.header = node.header.map((cell) => typeof cell === "string" ? parseInlines(cell, references, options) : cell)
        node.rows = node.rows.map((row) => row.map((cell) => typeof cell === "string" ? parseInlines(cell, references, options) : cell))
      } else if (node.type === "block_quote") resolve(node.children)
      else if (node.type === "list") {
        for (const item of node.items) {
          resolve(item.children)
          const first = item.children[0]?.type === "paragraph" ? item.children[0].children : []
          const task = options.gfm !== false && first?.[0]?.type === "text" && /^\[([ xX])\][ \t]+/.exec(first[0].literal)
          if (task) { item.task = task[1].toLowerCase() === "x"; first[0].literal = first[0].literal.slice(task[0].length) }
        }
      }
    }
  }
  resolve(children)
  return { type: "document", children, references }
}

export function parseMarkdownInline(raw, options = {}) {
  return parseInlines(String(raw ?? ""), Object.create(null), options)
}

export { parseInlines }
export { decodeEntityAt, escapeHtml } from "./commonmark-shared.mjs"
