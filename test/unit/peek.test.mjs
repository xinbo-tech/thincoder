import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { removeTempDirBestEffort } from "../teardown.mjs"
import {
  peekTool,
  peekMarkdownOutline,
  extractMarkdownSections,
  peekCodeOutline,
  extractCodeSymbols,
} from "../../thincoder-core/tools/peek.mjs"

test("peekMarkdownOutline extracts headings, skips fenced code, captures table headers and leads", () => {
  const md = [
    "> Authoritative design spec",
    "# Auth Design",
    "Overview sentence for auth.",
    "## Endpoints",
    "| Path | Method | Role |",
    "| --- | --- | --- |",
    "| /login | POST | public |",
    "```bash",
    "# Not a heading inside fence",
    "echo hi",
    "```",
    "### Token Refresh",
    "Refresh tokens rotate on every use.",
  ].join("\n")

  const out = peekMarkdownOutline(md)
  assert.ok(out.includes("> Authoritative design spec"))
  assert.ok(out.includes("# Auth Design"))
  assert.ok(out.includes("## Endpoints"))
  assert.ok(out.includes("table: Path | Method | Role"))
  assert.ok(out.includes("### Token Refresh"))
  assert.ok(!out.includes("Not a heading inside fence"))
})

test("extractMarkdownSections returns matched sections without duplicating nested children", () => {
  const md = [
    "# Guide",
    "Intro.",
    "## Dictionary",
    "Dict body line.",
    "### Dictionary Item",
    "Child body line.",
    "## Billing",
    "Billing body line.",
  ].join("\n")

  const out = extractMarkdownSections(md, "dictionary")
  assert.ok(out.includes("## Dictionary"))
  assert.ok(out.includes("### Dictionary Item"))
  assert.ok(!out.includes("## Billing"))
  // Nested heading appears once, not duplicated
  assert.equal(out.split("### Dictionary Item").length - 1, 1)
})

test("peekCodeOutline and extractCodeSymbols inspect JS/ESM and Python symbols", () => {
  const js = [
    "// Rate limiter module",
    "export function checkRate(req) {",
    "  if (!req) return false",
    "  return true",
    "}",
    "export class Bucket {",
    "  take() { return 1 }",
    "}",
  ].join("\n")

  const outline = peekCodeOutline(js, ".mjs")
  assert.ok(outline.includes("Rate limiter module"))
  assert.ok(outline.includes("L2: export function checkRate(req)"))
  assert.ok(outline.includes("L6: export class Bucket"))

  const sym = extractCodeSymbols(js, "checkRate", ".mjs")
  assert.ok(sym.includes("export function checkRate(req)"))
  assert.ok(sym.includes("return true"))
  assert.ok(!sym.includes("class Bucket"))

  const py = [
    "def compute(x):",
    "    return x + 1",
    "",
    "def other():",
    "    return 0",
  ].join("\n")
  const pySym = extractCodeSymbols(py, "compute", ".py")
  assert.ok(pySym.includes("def compute(x):"))
  assert.ok(pySym.includes("return x + 1"))
  assert.ok(!pySym.includes("def other"))
})

test("peekTool batch-inspects markdown & code via glob and excludes process docs by default", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "peek-test-"))
  t.after(() => removeTempDirBestEffort(root))

  mkdirSync(join(root, "docs/design"), { recursive: true })
  mkdirSync(join(root, "docs/batches"), { recursive: true })
  mkdirSync(join(root, "src"), { recursive: true })
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), JSON.stringify({
    version: 1,
    docRoot: { design: "docs/design", batches: "docs/batches" },
  }))
  writeFileSync(join(root, "docs/design/dict.md"), "# Dictionary\n## Create Entry\nUse POST /dict.\n")
  writeFileSync(join(root, "docs/batches/2026-11-27-tmp.md"), "# Batch\n## Create Entry\nProcess note.\n")
  writeFileSync(join(root, "src/dict.mjs"), "export function createDict(x) { return x }\n")

  const ctx = { cwd: root }
  const outOutline = await peekTool.execute({ glob: "docs/**/*.md" }, ctx)
  assert.ok(outOutline.includes("docs/design/dict.md"))
  assert.ok(!outOutline.includes("2026-11-27-tmp.md"), "process docs excluded by default")

  const outSections = await peekTool.execute({ glob: "docs/**/*.md", mode: "sections", query: "Create Entry" }, ctx)
  assert.ok(outSections.includes("Use POST /dict."))
  assert.ok(!outSections.includes("Process note."))

  const outSymbols = await peekTool.execute({ paths: ["src/dict.mjs"], mode: "symbols", query: "createDict" }, ctx)
  assert.ok(outSymbols.includes("export function createDict"))

  const missingQuery = await peekTool.execute({ paths: ["src/dict.mjs"], mode: "symbols" }, ctx)
  assert.ok(missingQuery.includes("query is required"))
})
