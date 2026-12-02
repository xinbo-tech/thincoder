/**
 * advisor-citation-fence.test.mjs — 引文围栏归属项目根（P2-8）、越界分类（P2-9）、
 * 不完整报告不作 prior（P3）。
 *
 * P2-8：`appendCitationReport` 的围栏基准 = 被审档的归属项目根（`findProjectContextRoot`），
 * 不是 workspace 锚——否则同 workspace 另一个项目的文件会被围栏放过。
 * P2-9：越界且不存在的路径报 `path traversal`，不报 `file unreadable`。
 * P3：含超时尾的表格输出形态上是评审、内容残缺——不作下一轮 prior。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/advisor-citation-fence.test.mjs`
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { appendCitationReport, verifyCitations } from "../../thincoder-core/advisor/citations.mjs"
import { findProjectContextRoot } from "../../thincoder-core/advisor/project-context.mjs"
import { settleAdvisorRun } from "../../thincoder-core/agent-tools/advisor-settle.mjs"

const MANIFEST = JSON.stringify({
  version: "0.0.0-test",
  phase: "test",
  docRoot: { design: "docs/core/design", batches: "docs/batches" },
  codePaths: ["src"],
  index: { publicRepos: [] },
}, null, 2)

const roots = []
after(() => {
  for (const p of roots) removeTempDirBestEffort(p)
})

function workspace(tag) {
  const ws = mkdtempSync(join(tmpdir(), `acf-${tag}-`))
  roots.push(ws)
  mkdirSync(join(ws, "projA/src"), { recursive: true })
  mkdirSync(join(ws, "projB/src"), { recursive: true })
  writeFileSync(join(ws, "projA/PROJECT-MANIFEST.json"), MANIFEST)
  writeFileSync(join(ws, "projB/PROJECT-MANIFEST.json"), MANIFEST)
  writeFileSync(join(ws, "projA/src/a.mjs"), "const x = 1\n")
  writeFileSync(join(ws, "projB/src/b.mjs"), "const y = 2\n")
  return ws
}

test("P2-9 越界且不存在的路径 ⇒ path traversal（不是 file unreadable）", () => {
  const ws = workspace("trav")
  const { failed } = verifyCitations("see ../outside/nope.mjs:1: some content here", ws)
  assert.equal(failed.length, 1, `一条失败：${JSON.stringify(failed)}`)
  assert.match(failed[0].reason, /path traversal/, `分类 = 越界：${failed[0].reason}`)
})

test("P2-9 反证：越界但存在的路径仍报 path traversal", () => {
  const ws = workspace("trav2")
  writeFileSync(join(ws, "..", "outside-real.mjs"), "const z = 3\n")
  const { failed } = verifyCitations("see ../outside-real.mjs:1: const z = 3", ws)
  assert.equal(failed.length, 1, `一条失败：${JSON.stringify(failed)}`)
  assert.match(failed[0].reason, /path traversal/, `分类 = 越界：${failed[0].reason}`)
})

test("P2-8 workspace 锚 + 归属项目根围栏 ⇒ 跨项目文件命中", () => {
  const ws = workspace("fence")
  const scope = [join(ws, "projA/src/a.mjs")]
  const base = findProjectContextRoot(ws, scope)
  assert.equal(base, join(ws, "projA"), "归属项目根 = projA")
  const out = appendCitationReport("see src/a.mjs:1: const x = 1", base, { scope })
  assert.match(out, /1\/1 citations match/, `围栏按 projA 解析 ⇒ 命中：${out}`)
})

test("P2-8 反证：用 workspace 根作围栏 ⇒ 同一引文报 unreadable（旧行为）", () => {
  const ws = workspace("fence2")
  const out = appendCitationReport("see src/a.mjs:1: const x = 1", ws, { scope: [] })
  assert.match(out, /0\/1 citations match/, `workspace 根下 src/a.mjs 不存在：${out}`)
})

test("P3 不完整报告不作 prior", () => {
  const ws = workspace("prior")
  const agent = { cwd: ws, _advisorRound: 0 }
  const run = { reviewType: "code", round: 0, open: true, approvedSuffix: null }
  const entry = { id: "1", reviewType: "code", run, report: "Advisor: review timeout after 30s.\n\n| a | b | c |", cancelled: false }
  settleAdvisorRun(agent, entry)
  assert.equal(run.priorOutput, undefined, "含超时尾的报告不进 prior")
})

test("P3 反证：完整报告作 prior", () => {
  const ws = workspace("prior2")
  const agent = { cwd: ws, _advisorRound: 0 }
  const run = { reviewType: "code", round: 0, open: true, approvedSuffix: null }
  const entry = { id: "1", reviewType: "code", run, report: "| a | b | c |\n\nVERDICT: pass", cancelled: false }
  settleAdvisorRun(agent, entry)
  assert.equal(typeof run.priorOutput, "string", "完整报告进 prior")
  assert.match(run.priorOutput, /VERDICT: pass/, "prior 承载评审正文")
})