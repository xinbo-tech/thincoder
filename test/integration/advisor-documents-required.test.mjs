/**
 * advisor-documents-required.test.mjs — 设计评审 `documents` 必填（F36 / N2 / ADVISOR-GUARDS.md §12）。
 *
 * 业务可观察面 = 拒发回执（首行稳定前缀 + 标识行判据名 + 两个期望形 + 收尾句）与零副作用
 * （零实例 / 零槽 / 零 LLM）。驱动面 = 真工具 `advisorTool.execute`——本门发生在工具入参门，
 * 结算函数不参与。
 *
 * 为什么这条门存在：`documents` 缺省时旧实现回退到 git diff 猜范围（N2 明禁），且 `docAbs` 为空
 * 会让封印、冻结窗、陈旧判定三面同时失效——token 绑不到任何档。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/advisor-documents-required.test.mjs`
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { advisorTool } from "../../thincoder-core/agent-tools/advisor.mjs"
// 台账缝：documents 门在账链门之后（§2.3 第 4→5 项）——夹具须挂一条在途行，否则先命中 batchdoc-no-ledger。
const { _resetLedgerDirForTest, _setLedgerDirForTest, ledgerAdd, ledgerUpdate } = await import("../../thincoder-core/ledger.mjs")

const BATCH_REL = "docs/batches/fixture.md"
const DESIGN_REL = "docs/core/design/DESIGN-FIXTURE.md"

const recordText = () => [
  "# 夹具批 · documents 必填",
  "",
  "> 编制：夹具 · 2026-11-30 · 来源 = 集成夹具。",
  "",
  "## §1 讨论（主 agent）",
  "**状态行**：🔄 进行中",
  "",
  "夹具讨论。",
  "",
  "## §2 批次任务与设计（eng-designer）",
  "**状态行**：设计完成",
  "",
  "夹具任务。",
  "",
  "## §3 设计评审（评审子代理）",
  "",
  "## §4 用户批准（主 agent）",
  "夹具批准。",
  "",
  "## §5 实施记录（eng-coder）",
  "夹具实施。",
  "",
  "## §6 验证与收口（父代理）",
  "夹具收口。",
  "",
].join("\n")

const ledgerDir = mkdtempSync(join(tmpdir(), "adr-ledger-"))
_setLedgerDirForTest(ledgerDir)
const roots = []
after(() => {
  _resetLedgerDirForTest()
  for (const p of roots) removeTempDirBestEffort(p)
  removeTempDirBestEffort(ledgerDir)
})

function fixture(tag) {
  const root = mkdtempSync(join(tmpdir(), `adr-${tag}-`))
  roots.push(root)
  mkdirSync(join(root, "docs/batches"), { recursive: true })
  mkdirSync(join(root, "docs/core/design"), { recursive: true })
  // 台账库按项目根定位（`PROJECT-MANIFEST.json`）——夹具须是项目，否则 ledgerAdd 拒。
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), JSON.stringify({
    version: "0.0.0-test",
    phase: "test",
    docRoot: { design: "docs/core/design", batches: "docs/batches" },
    codePaths: ["thincoder-core"],
    index: { publicRepos: [] },
  }, null, 2))
  writeFileSync(join(root, BATCH_REL), recordText())
  writeFileSync(join(root, DESIGN_REL), "# 设计夹具\n\n夹具正文。\n")
  // 账链门（§2.3 第 4 项）先于 documents 门（第 5 项）：挂一条在途行，让被测门成为第一个拒因。
  const id = ledgerAdd({ cwd: root, row: { kind: "tech_todo", title: "夹具批 · documents 必填" }, boundary: root })
  ledgerUpdate({ cwd: root, id, patch: { status: "在途", task_book: BATCH_REL }, boundary: root })
  const agent = { cwd: root, _slot: 1, config: { agent: { engineering: true } } }
  return { root, agent, batchAbs: join(root, BATCH_REL) }
}

/** 拒发回执的四件（首行 / 判据名 / 两个期望形 / 收尾句）+ 零副作用。 */
function assertDocumentsRefusal(receipt, agent, toolCallId) {
  assert.match(receipt, /^Advisor: launch refused — a design review must carry `documents`/, `拒发首行点名 documents 必填：${receipt}`)
  assert.match(receipt, /criterion=documents-missing/, `标识行载判据名：${receipt}`)
  assert.match(receipt, /Expected form 1 — project-root-relative:/, "期望形第 1 句")
  assert.match(receipt, /Expected form 2 — absolute:/, "期望形第 2 句")
  assert.match(receipt, /Nothing was sent:/, "收尾句：零发送")
  assert.equal(agent._advisorRefusals.has(toolCallId), true, "拒发登记")
  assert.equal(agent._engDesignTokens?.size ?? 0, 0, "零签发（槽数不变）")
  assert.equal(agent._advisorRuns?.size ?? 0, 0, "零评审实例")
}

test("设计评审不带 documents ⇒ 拒发 documents-missing", async () => {
  const { agent, batchAbs } = fixture("absent")
  const receipt = String(await advisorTool.execute(
    { type: "design", async: false, batchDoc: batchAbs },
    { agent, _toolCallId: "t-absent" },
  ))
  assertDocumentsRefusal(receipt, agent, "t-absent")
})

test("设计评审 documents=[] ⇒ 拒发 documents-missing", async () => {
  const { agent, batchAbs } = fixture("empty")
  const receipt = String(await advisorTool.execute(
    { type: "design", async: false, documents: [], batchDoc: batchAbs },
    { agent, _toolCallId: "t-empty" },
  ))
  assertDocumentsRefusal(receipt, agent, "t-empty")
})

test("设计评审 documents 全是空白串 ⇒ 拒发 documents-missing", async () => {
  const { agent, batchAbs } = fixture("blank")
  const receipt = String(await advisorTool.execute(
    { type: "design", async: false, documents: ["   ", "\t"], batchDoc: batchAbs },
    { agent, _toolCallId: "t-blank" },
  ))
  assertDocumentsRefusal(receipt, agent, "t-blank")
})

test("代码评审带不存在的 documents ⇒ 拒发 scope-not-doc（两轨同判）", async () => {
  const { agent } = fixture("codebad")
  const receipt = String(await advisorTool.execute(
    { type: "code", async: false, paths: ["src/a.mjs"], documents: ["docs/nope.md"] },
    { agent, _toolCallId: "t-codebad" },
  ))
  assert.match(receipt, /^Advisor: documents must be documentation files/, `拒发首行点名 documents：${receipt}`)
  assert.match(receipt, /criterion=scope-not-doc/, `判据名：${receipt}`)
  assert.equal(agent._advisorRefusals.has("t-codebad"), true, "拒发登记")
  assert.equal(agent._engDesignTokens?.size ?? 0, 0, "零签发")
  assert.equal(agent._advisorRuns?.size ?? 0, 0, "零评审实例")
})