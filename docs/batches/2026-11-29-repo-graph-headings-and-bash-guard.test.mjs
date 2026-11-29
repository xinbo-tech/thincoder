import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { parseMarkdownDoc } from "../../thincoder-core/doc-graph/code-parsers.mjs"
import { syncGraph } from "../../thincoder-core/doc-graph/store.mjs"
import { queryContextPack, getTurnZeroGraphPack } from "../../thincoder-core/doc-graph.mjs"
import { repoGraphTool } from "../../thincoder-core/agent-tools/doc-graph.mjs"
import { isBashCodeFragmentCommand } from "../../thincoder-core/tools/bash.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, "../..")

function makeTempRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tc-graph-headings-"))
  fs.mkdirSync(path.join(dir, "docs/core/design"), { recursive: true })
  fs.mkdirSync(path.join(dir, "docs/batches"), { recursive: true })
  fs.mkdirSync(path.join(dir, "src"), { recursive: true })

  fs.writeFileSync(
    path.join(dir, "docs/core/design/PLANNING.md"),
    [
      "# 规划步设计",
      "",
      "## 独立规划步与配置开关",
      "",
      "主实现见 `src/planning.mjs` 中的 `resolvePlanningConfig`。",
      "",
      "### 触发条件",
      "默认开启。",
    ].join("\n"),
    "utf8"
  )
  fs.writeFileSync(
    path.join(dir, "docs/batches/2026-11-01-planning-note.md"),
    "# 规划步 独立规划步 配置开关 批档\n\n过程记录。\n",
    "utf8"
  )
  fs.writeFileSync(
    path.join(dir, "src/planning.mjs"),
    "export function resolvePlanningConfig(cfg) { return cfg }\n",
    "utf8"
  )
  fs.writeFileSync(
    path.join(dir, "src/config-defaults.mjs"),
    "export const DEFAULT_PLANNING = { enabled: true }\n",
    "utf8"
  )
  return dir
}

test("parseMarkdownDoc extracts H1-H4 headings with line numbers", () => {
  const md = "# 顶层标题\n\n正文\n## 独立规划步\n### 配置开关 ##\n##### 五级忽略\n"
  const { headings } = parseMarkdownDoc(md)
  assert.deepEqual(headings, [
    { title: "顶层标题", level: 1, line: 1 },
    { title: "独立规划步", level: 2, line: 4 },
    { title: "配置开关", level: 3, line: 5 },
  ])
})

test("fixture repo: headings table (schema v4) enables Chinese multi-token & multi-word queries while skipping batch docs", async () => {
  const dir = makeTempRepo()
  try {
    const { db } = syncGraph(dir)
    const ver = db.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get()?.value
    const rows = db.prepare("SELECT file, title, level, line FROM headings ORDER BY file, line").all()
    db.close()
    assert.equal(ver, "4")
    assert.ok(rows.some((r) => r.file === "docs/core/design/PLANNING.md" && r.title === "独立规划步与配置开关"))

    // 1. 中文空格分隔多关键词：命中权威设计档而非 docs/batches 过程档
    const pack1 = await queryContextPack(dir, "规划步 独立规划步 配置开关")
    assert.equal(pack1.ok, true)
    assert.equal(pack1.target, "docs/core/design/PLANNING.md")
    assert.match(pack1.text, /命中章节：独立规划步与配置开关/)
    assert.ok(pack1.readingPack.some((p) => p.path === "src/planning.mjs"))

    // 2. 英文多词路径+符号查询
    const pack2 = await queryContextPack(dir, "planning config")
    assert.equal(pack2.ok, true)
    assert.ok(
      pack2.target === "src/planning.mjs" || pack2.target === "src/config-defaults.mjs",
      `unexpected target: ${pack2.target}`
    )

    // 3. Turn 0 高置信门：不采纳宽泛 multi-token 自由文本
    const tz = await getTurnZeroGraphPack(dir, "请帮我看看规划步配置开关怎么回事")
    assert.equal(tz, null)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test("real thincoder repo: live-run turn-6 query '规划步 独立规划步 配置开关' now hits authoritative design doc", async () => {
  const pack = await queryContextPack(REPO_ROOT, "规划步 独立规划步 配置开关")
  assert.equal(pack.ok, true, `expected hit, got: ${pack.text}`)
  assert.equal(pack.targetInfo?.kind, "doc")
  assert.ok(!pack.target.startsWith("docs/batches/"), `should not pick process doc: ${pack.target}`)
  assert.match(pack.text, /命中章节：/)
})

test("isBashCodeFragmentCommand catches PowerShell Get-ChildItem repo listings while allowing external/test commands", () => {
  // live-run 中真实出现的 4 类 Get-ChildItem 漏网命令
  assert.equal(
    isBashCodeFragmentCommand('Get-ChildItem -Path D:\\teamcode\\thincoder\\docs -Recurse -File | Select-Object -ExpandProperty FullName'),
    true
  )
  assert.equal(
    isBashCodeFragmentCommand('Get-ChildItem -Path D:\\teamcode\\thincoder\\thincoder-core -Recurse -Filter "*.mjs"'),
    true
  )
  assert.equal(
    isBashCodeFragmentCommand('gci -Recurse -Include *.md,*.mjs'),
    true
  )
  assert.equal(
    isBashCodeFragmentCommand('Get-ChildItem thincoder-cli\\src -Name'),
    true
  )
  assert.equal(
    isBashCodeFragmentCommand('cd D:\\teamcode\\thincoder && ls thincoder-core && echo --- && ls thincoder-core/prompts'),
    true
  )

  // 必须放行的正当命令
  assert.equal(
    isBashCodeFragmentCommand('ls -la "C:\\Users\\liwei\\.thincoder\\tmp\\knapcio" 2>$null'),
    false
  )
  assert.equal(
    isBashCodeFragmentCommand('Get-ChildItem -Path .thincoder\\traces | Sort-Object LastWriteTime -Descending | Select-Object -First 5'),
    false
  )
  assert.equal(
    isBashCodeFragmentCommand('Get-ChildItem node_modules/@thincoder'),
    false
  )
  assert.equal(
    isBashCodeFragmentCommand('node --test docs/batches/2026-11-29-repo-graph-headings-and-bash-guard.test.mjs'),
    false
  )
  assert.equal(
    isBashCodeFragmentCommand('git status --short'),
    false
  )
})

test("repo_graph tool schema & prompts explicitly advertise Chinese/English topic multi-keyword & heading search", () => {
  assert.match(repoGraphTool.description, /topic-keyword|multi-keywords/i)
  assert.match(repoGraphTool.parameters.properties.query.description, /topic keywords|H1-H4 headings/i)
  const planPrompt = fs.readFileSync(path.join(REPO_ROOT, "thincoder-core/prompts/planning-next-moves.md"), "utf8")
  assert.match(planPrompt, /中英文功能关键词/)
  assert.match(planPrompt, /action="impact"/)
})
