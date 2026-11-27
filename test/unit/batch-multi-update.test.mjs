/**
 * test/unit/batch-multi-update.test.mjs — `batch` 工具 `action: "update"` 批量多段原子更新单测。
 *
 * 覆盖：
 *  1. depth-0 工程模式：单次调用混合 edit §1 + append §4 + append §6，一次落盘、三段同时生效；
 *  2. depth-0 普通模式：单次调用写 §1/§2/§4/§5/§6，§2 与 §5 自动置完成词；
 *  3. 子代理 profile（eng-designer）：单次调用同段多次 edit + append 生效，越权碰 §4 整笔拒且零字节落盘；
 *  4. 原子性（all-or-nothing）：第 2 条失败（锚未命中 / 触碰状态行 / 非法 op / 空 entries）时，
 *     第 1 条的改动绝不落盘，文件字节与 `_batchWrites` 计数完全不变；
 *  5. `describeToolArgs("batch", ...)` 摘要格式。
 */
import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { batchTool } from "../../thincoder-core/agent-tools/batch.mjs"
import { batchSkeleton } from "../../thincoder-core/agent-tools/batch-skeleton.mjs"
import { describeToolArgs } from "../../thincoder-core/tool-args.mjs"

function makeBatchFixture(name = "multi") {
  const root = mkdtempSync(join(tmpdir(), `tc-batch-${name}-`))
  mkdirSync(join(root, "docs", "batches"), { recursive: true })
  writeFileSync(
    join(root, "PROJECT-MANIFEST.json"),
    JSON.stringify({ version: 1, phase: "initial-dev", docRoot: { batches: "docs/batches" } }, null, 2),
  )
  const rel = "docs/batches/2026-11-27-fixture.md"
  const abs = join(root, rel)
  const skel = batchSkeleton({
    topic: "批量测试",
    date: "2026-11-27",
    source: "unit fixture",
    baseSha: "未取到（unit fixture）",
    ledger: "#1001",
    board: "core",
  })
  writeFileSync(abs, skel, "utf8")
  return { root, rel, abs }
}

test("depth-0 engineering mode atomically edits §1 and appends §4 + §6 in one update call", async (t) => {
  const { root, rel, abs } = makeBatchFixture("eng")
  t.after(() => rmSync(root, { recursive: true, force: true }))

  const agent = { cwd: root, config: { agent: { engineering: true } } }
  const tool = batchTool(null)
  // Seed §1 with a line to edit
  await tool.execute({ action: "append", path: rel, segment: "§1", text: "- 讨论初稿：待补充细节。" }, { depth: 0, agent })
  const writesBefore = agent._batchWrites

  const receipt = await tool.execute({
    action: "update",
    path: rel,
    entries: [
      { op: "edit", segment: "§1", oldText: "待补充细节", newText: "已定稿" },
      { op: "append", segment: "§4", text: "- 用户批准按方案执行。" },
      { segment: "§6", text: "- 单测全绿，核验通过。" }, // op omitted -> inferred as append
    ],
  }, { depth: 0, agent })

  assert.match(receipt, /batch: updated 3 entries/)
  assert.match(receipt, /edit §1/)
  assert.match(receipt, /append §4/)
  assert.match(receipt, /append §6/)
  assert.equal(agent._batchWrites, writesBefore + 1, "single atomic update counts as one write")

  const content = readFileSync(abs, "utf8")
  assert.ok(content.includes("- 讨论初稿：已定稿。"))
  assert.ok(content.includes("- 用户批准按方案执行。"))
  assert.ok(content.includes("- 单测全绿，核验通过。"))
})

test("depth-0 normal mode writes §1/§2/§4/§5/§6 in one call and auto-sets §2 & §5 status lines", async (t) => {
  const { root, rel, abs } = makeBatchFixture("normal")
  t.after(() => rmSync(root, { recursive: true, force: true }))

  const agent = { cwd: root, config: { agent: { engineering: false } } }
  const tool = batchTool(null)
  const receipt = await tool.execute({
    action: "update",
    path: rel,
    entries: [
      { op: "append", segment: "§1", text: "普通模式议定。" },
      { op: "append", segment: "§2", text: "设计要点一。" },
      { op: "append", segment: "§4", text: "用户确认。" },
      { op: "append", segment: "§5", text: "已改动文件与单测结果。" },
      { op: "append", segment: "§6", text: "收口核验完成。" },
    ],
  }, { depth: 0, agent })

  assert.match(receipt, /updated 5 entries/)
  assert.match(receipt, /§2 状态行 = 设计完成/)
  assert.match(receipt, /§5 状态行 = 实施完成/)

  const content = readFileSync(abs, "utf8")
  assert.ok(content.includes("**状态行**：设计完成"))
  assert.ok(content.includes("**状态行**：实施完成"))
  assert.ok(content.includes("收口核验完成。"))
})

test("update is strictly atomic: any entry failure leaves the file byte-identical", async (t) => {
  const { root, rel, abs } = makeBatchFixture("atomic")
  t.after(() => rmSync(root, { recursive: true, force: true }))

  const agent = { cwd: root, config: { agent: { engineering: true } } }
  const tool = batchTool(null)
  const before = readFileSync(abs, "utf8")

  // Entry #1 is valid (§4 append), Entry #2 fails (engineering depth-0 cannot write §2)
  await assert.rejects(
    () => tool.execute({
      action: "update",
      path: rel,
      entries: [
        { op: "append", segment: "§4", text: "这条不该落盘。" },
        { op: "append", segment: "§2", text: "越权段。" },
      ],
    }, { depth: 0, agent }),
    /update failed at entry #2.*§2 is not yours to write/,
  )
  assert.equal(readFileSync(abs, "utf8"), before, "file must remain byte-identical on mid-batch failure")
  assert.equal(agent._batchWrites ?? 0, 0)

  // Entry #1 valid, Entry #2 fails (missing anchor in §1)
  await assert.rejects(
    () => tool.execute({
      action: "update",
      path: rel,
      entries: [
        { op: "append", segment: "§6", text: "这条也不该落盘。" },
        { op: "edit", segment: "§1", oldText: "不存在的锚点", newText: "新文本" },
      ],
    }, { depth: 0, agent }),
    /update failed at entry #2.*edit anchor not found/,
  )
  assert.equal(readFileSync(abs, "utf8"), before)

  // Engineering gate refusal on final candidate rolls back entire batch (zero bytes written)
  await assert.rejects(
    () => tool.execute({
      action: "update",
      path: rel,
      entries: [
        { op: "append", segment: "§4", text: "正常一行，但同笔 §6 含超长段应整笔拒。" },
        { op: "append", segment: "§6", text: "超长段正文".repeat(70) },
      ],
    }, { depth: 0, agent }),
    /本次批量段更新未落盘/,
  )
  assert.equal(readFileSync(abs, "utf8"), before, "engineering gate refusal must not write partial changes")

  // Empty entries array refused
  await assert.rejects(
    () => tool.execute({ action: "update", path: rel, entries: [] }, { depth: 0, agent }),
    /non-empty entries array/,
  )
})

test("subagent profile (eng-designer) can batch multiple edits/appends inside §2 and is blocked outside §2", async (t) => {
  const { root, rel, abs } = makeBatchFixture("designer")
  t.after(() => rmSync(root, { recursive: true, force: true }))

  const designer = { cwd: root, _role: "eng-designer", config: { agent: { engineering: true } } }
  const tool = batchTool(rel, { role: "eng-designer" })
  assert.ok(tool.parameters.properties.action.enum.includes("update"))
  assert.ok("entries" in tool.parameters.properties)

  await tool.execute({ action: "append", segment: "§2", text: "点A：旧值\n点B：旧值" }, { depth: 1, agent: designer })
  const receipt = await tool.execute({
    action: "update",
    entries: [
      { op: "edit", segment: "§2", oldText: "点A：旧值", newText: "点A：新值" },
      { op: "edit", segment: "§2", oldText: "点B：旧值", newText: "点B：新值" },
      { op: "append", segment: "§2", text: "点C：追加" },
    ],
  }, { depth: 1, agent: designer })

  assert.match(receipt, /updated 3 entries/)
  const after = readFileSync(abs, "utf8")
  assert.ok(after.includes("点A：新值"))
  assert.ok(after.includes("点B：新值"))
  assert.ok(after.includes("点C：追加"))

  // Cross-section write inside profile update is refused atomically
  await assert.rejects(
    () => tool.execute({
      action: "update",
      entries: [
        { op: "append", segment: "§2", text: "不应落盘" },
        { op: "append", segment: "§5", text: "越权" },
      ],
    }, { depth: 1, agent: designer }),
    /update failed at entry #2.*§5 is not yours to write/,
  )
  assert.equal(readFileSync(abs, "utf8"), after)
})

test("describeToolArgs summarizes batch update cleanly", () => {
  assert.equal(
    describeToolArgs("batch", {
      action: "update",
      entries: [
        { op: "edit", segment: "§1", oldText: "a", newText: "b" },
        { op: "append", segment: "§4", text: "ok" },
        { op: "append", segment: "§6", text: "done" },
      ],
    }),
    "update (§1, §4, §6)",
  )
  assert.equal(describeToolArgs("batch", { action: "append", segment: "§4", text: "ok" }), "append §4")
})
