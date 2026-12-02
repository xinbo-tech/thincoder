/**
 * advisor-design-message.test.mjs — 设计评审消息面补全（P1-4 / P1-5）。
 *
 * P1-4：design 分支补 `## Conversation Background` 与 `## Review Criteria`（与 code 分支同源同序），
 * 删 `scope (appropriate?)`，`Do NOT run git diff` 改为允许按判据读代码。
 * P1-5：批档简报块带「本批变更区」——从 §2 机读清单表取第一列路径。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/advisor-design-message.test.mjs`
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { buildAdvisorUserMessage } from "../../thincoder-core/advisor/messages.mjs"
import { injectDocumentMap } from "../../thincoder-core/advisor/project-context.mjs"
import { buildBatchBrief } from "../../thincoder-core/agent-tools/batch-read.mjs"

const DESIGN_REL = "docs/core/design/DESIGN-FIXTURE.md"
const BATCH_REL = "docs/batches/fixture.md"

const MANIFEST = JSON.stringify({
  version: "0.0.0-test",
  phase: "test",
  docRoot: {
    requirements: "docs/core/requirements",
    design: "docs/core/design",
    batches: "docs/batches",
  },
  codePaths: ["thincoder-core"],
  index: { publicRepos: [] },
}, null, 2)

const recordText = ({ changeSet = true } = {}) => [
  "# 夹具批 · 设计评审消息面",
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
  ...(changeSet
    ? [
        "**受影响文件（机读清单）**",
        "",
        "| 档 | 分拆方案 |",
        "|---|---|",
        "| thincoder-core/a.mjs | 改 A |",
        "| thincoder-core/b.mjs | 改 B |",
        "",
      ]
    : []),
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

const roots = []
after(() => {
  for (const p of roots) removeTempDirBestEffort(p)
})

function fixture(tag, { changeSet = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), `adm-${tag}-`))
  roots.push(root)
  mkdirSync(join(root, "docs/batches"), { recursive: true })
  mkdirSync(join(root, "docs/core/design"), { recursive: true })
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), MANIFEST)
  writeFileSync(join(root, BATCH_REL), recordText({ changeSet }))
  writeFileSync(join(root, DESIGN_REL), "# 设计夹具\n\n夹具正文。\n")
  const agent = {
    cwd: root,
    history: [{ messages: [{ role: "user", content: "把评审的 documents 改成必填。" }] }],
    provider: { name: "test", model: "m", context: 100000 },
  }
  return { root, agent, batchAbs: join(root, BATCH_REL) }
}

test("设计评审消息含对话背景与项目评审准则", () => {
  const { agent } = fixture("bg")
  const body = buildAdvisorUserMessage(agent, null, "design", null, [DESIGN_REL], "", null, null, null, false)
  assert.match(body, /## Conversation Background \(recent turns\)/, "对话背景块在场")
  assert.match(body, /把评审的 documents 改成必填/, "用户原话进背景")
  assert.match(body, /## Review Criteria/, "项目评审准则块在场")
})

test("设计评审消息不再把 scope 当评审维度", () => {
  const { agent } = fixture("noscope")
  const body = buildAdvisorUserMessage(agent, null, "design", null, [DESIGN_REL], "", null, null, null, false)
  assert.equal(body.includes("scope (appropriate?)"), false, "scope 维度已删")
})

test("设计评审消息允许按判据读代码（不再一律禁读）", () => {
  const { agent } = fixture("codeok")
  const body = buildAdvisorUserMessage(agent, null, "design", null, [DESIGN_REL], "", null, null, null, false)
  assert.match(body, /Reading code is allowed where a criterion needs it/, "读代码的边界句在场")
})

test("批档简报带本批变更区（§2 机读清单第一列）", () => {
  const { root, batchAbs } = fixture("cs")
  const brief = buildBatchBrief(batchAbs, root)
  assert.match(brief, /## This batch's change set \(F36\)/, "变更区块在场")
  assert.match(brief, /- thincoder-core\/a\.mjs/, "清单第 1 项")
  assert.match(brief, /- thincoder-core\/b\.mjs/, "清单第 2 项")
})

test("批档无机读清单 ⇒ 不出现变更区块（不猜）", () => {
  const { root, batchAbs } = fixture("nocs", { changeSet: false })
  const brief = buildBatchBrief(batchAbs, root)
  assert.equal(brief.includes("This batch's change set"), false, "无清单 ⇒ 无块")
})

test("P1-6 manifest 读抛 ⇒ 文档地图降级，不中断消息组装", () => {
  const root = mkdtempSync(join(tmpdir(), "adm-p16-"))
  roots.push(root)
  mkdirSync(join(root, "PROJECT-MANIFEST.json")) // 目录 ⇒ readFileSync 抛 EISDIR（非 ENOENT）
  const parts = []
  assert.doesNotThrow(() => injectDocumentMap({ cwd: root }, parts, []), "读抛不得中断消息组装")
  assert.ok(parts.some((p) => p.includes("could not be read") && p.includes("manifest read failed")), `降级句点名原因：${parts.join("\n")}`)
})