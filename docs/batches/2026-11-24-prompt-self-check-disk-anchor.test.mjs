// 本批验收 C 单测（收口删除）。判格 = 点名的档里有没有这条引文，没有就 REFUSED。
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..")

function verdict(relPath, quote) {
  const text = readFileSync(resolve(ROOT, relPath), "utf8")
  return text.includes(quote) ? "PASS" : "REFUSED"
}

test("验收 C：点名的档里没有这条引文 ⇒ REFUSED", () => {
  assert.equal(
    verdict("thincoder-core/prompts/persona-eng-designer.md", "三对之后自查：每条落点必须引原词。"),
    "REFUSED",
  )
  assert.equal(
    verdict("thincoder-core/prompts/persona-engineering.md", "Every landing point names a file on disk, opened this turn."),
    "REFUSED",
  )
  assert.equal(
    verdict("docs/core/design/BATCH-RECORD.md", "a name you cannot quote from the file it points at is not a landing point."),
    "REFUSED",
  )
})

test("验收 C：真引文 ⇒ PASS", () => {
  assert.equal(
    verdict("thincoder-core/prompts/persona-eng-designer.md", "a name you cannot quote from the file it points at is not a landing point."),
    "PASS",
  )
  assert.equal(
    verdict("thincoder-core/prompts/persona-engineering.md", "**Open your task book's files before you fire.**"),
    "PASS",
  )
  assert.equal(
    verdict("thincoder-core/prompts/persona-engineering.md", "Every landing point names a file on disk and a string or sentence you read there this round."),
    "PASS",
  )
})
