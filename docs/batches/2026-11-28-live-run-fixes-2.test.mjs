import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { removeTempDirBestEffort } from "../../test/teardown.mjs"
import { buildCompressMessages } from "../../thincoder-core/compress-form.mjs"
import { assembleRequestMessages, beginTurn, pushReal, retain, setInject, setSessionHead } from "../../thincoder-core/context-push.mjs"
import { collectWorkStateHintPaths, workStateBlock, WORK_STATE_REINJECT_PREFIX } from "../../thincoder-core/compaction-work-state.mjs"
import { buildPlanningPromptMessage, loadPlanningChecklist } from "../../thincoder-core/agent/planning-step.mjs"

const { _resetLedgerDirForTest, _setLedgerDirForTest, openLedger } =
  await import("../../thincoder-core/ledger-db.mjs")

const MANIFEST = JSON.stringify({
  version: "0.0.0-test",
  phase: "test",
  docRoot: { batches: "docs/batches" },
  codePaths: ["src"],
  index: { publicRepos: [] },
}, null, 2)

const OPEN_BATCH = [
  "# 测试批档",
  "",
  "## §1 讨论与结论（主 agent）",
  "",
  "**状态行**：进行中（测试）",
  "",
  "- **已定决定**：按单源对齐前缀 · 依据：「实测」· 时间：23:30",
  "",
].join("\n")

test("buildCompressMessages 与 assembleRequestMessages 逐字节对齐（含 _retained、compaction-summary、_sessionHead）", () => {
  const agent = {
    history: [],
    _fullHistory: [],
    provider: { name: "deepseek", model: "deepseek-chat" },
  }
  retain(agent, "skill:demo", { role: "user", content: "[Skill: demo] body" })
  setInject(agent, "compaction-summary", "# Previous summary\n- item 1")
  setSessionHead(agent, "[System reminder: session head — cli · mode: normal · slot: 97]")
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "第一条真实用户消息" })
  pushReal(agent, { role: "assistant", content: "收到，开始检查。", tool_calls: [{ id: "c1", type: "function", function: { name: "read", arguments: "{\"path\":\"a.mjs\"}" } }] })
  pushReal(agent, { role: "tool", tool_call_id: "c1", name: "read", content: "file content" })
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "第二条用户消息" })
  pushReal(agent, { role: "assistant", content: "好的，继续。" })

  const turnReq = assembleRequestMessages(agent, { systemPrompt: "SYS", toolsDeclared: true })
  const flat = agent.history.flatMap((t) => t.messages)
  // tailStart = 3（压缩第 1 轮的 3 条消息：user0 + assistant0 + tool0）
  const compressReq = buildCompressMessages(
    flat,
    3,
    "SYS",
    "SUMMARIZE NOW",
    "# Previous summary\n- item 1",
    "deepseek",
    null,
    false,
    true,
    { sessionHead: agent._sessionHead, retained: agent._retained },
  )

  // 前缀长度 = system(1) + retained(1) + compaction-summary(1) + middle(3) = 6 条，应逐字节一致
  assert.equal(compressReq.length, 7)
  for (let i = 0; i < 6; i++) {
    assert.deepEqual(
      { role: compressReq[i].role, content: compressReq[i].content, tool_calls: compressReq[i].tool_calls, tool_call_id: compressReq[i].tool_call_id },
      { role: turnReq[i].role, content: turnReq[i].content, tool_calls: turnReq[i].tool_calls, tool_call_id: turnReq[i].tool_call_id },
      `message[${i}] 必须与回合请求逐字节一致以命中 KV Cache`,
    )
  }
  assert.ok(compressReq[3].content.includes("[System reminder: session head"), "首条真实 user 副本必须拼上 _sessionHead")
  assert.equal(flat[0].content, "第一条真实用户消息", "原始 history 消息不得被原地修改")
  assert.equal(compressReq[6].content, "SUMMARIZE NOW")
})

test("buildCompressMessages 多模态数组 user 消息也能无损贴入 _sessionHead", () => {
  const flat = [
    { role: "user", content: [{ type: "text", text: "看图说话" }] },
    { role: "assistant", content: "看到了" },
  ]
  const out = buildCompressMessages(
    flat, 2, "SYS", "INST", null, "deepseek", null, false, false,
    { sessionHead: "[System reminder: session head — test]" },
  )
  assert.equal(out[1].content.length, 2)
  assert.deepEqual(out[1].content[1], { type: "text", text: "[System reminder: session head — test]" })
  assert.equal(flat[0].content.length, 1, "原始分片数组不得被原地修改")
})

test("workStateBlock 在多项目父工作区下按 hintPaths 精准命中活跃子仓且不越出 boundary", async (t) => {
  const ws = mkdtempSync(join(tmpdir(), "ws-multi-root-"))
  const ledgerDir = mkdtempSync(join(tmpdir(), "ws-multi-ledger-"))
  _setLedgerDirForTest(ledgerDir)
  t.after(() => {
    _resetLedgerDirForTest()
    removeTempDirBestEffort(ws)
    removeTempDirBestEffort(ledgerDir)
  })

  const repoA = join(ws, "repo-a")
  const repoB = join(ws, "repo-b")
  for (const r of [repoA, repoB]) {
    mkdirSync(join(r, "docs", "batches"), { recursive: true })
    mkdirSync(join(r, "src"), { recursive: true })
    writeFileSync(join(r, "PROJECT-MANIFEST.json"), MANIFEST)
  }
  writeFileSync(join(repoA, "docs", "batches", "2026-11-28-a.md"), OPEN_BATCH)
  writeFileSync(join(repoB, "docs", "batches", "2026-11-28-b.md"), OPEN_BATCH)

  const dbA = openLedger(repoA, { create: true, boundary: ws })
  dbA.prepare(
    "INSERT INTO items (kind, status, title, board, req_doc, task_book, evidence, trigger, executor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  ).run("tech_todo", "在途", "子仓 A 在途任务", null, null, "docs/batches/2026-11-28-a.md", null, null, null, "2026-11-28T15:00:00Z", "2026-11-28T15:00:00Z")
  dbA.close()

  // 1) hintPaths 命中 repo-a：只返回 repo-a 的批档和台账，路径带 repo-a/ 前缀，不混入 repo-b
  const blockA = await workStateBlock({
    cwd: ws,
    boundary: ws,
    hintPaths: [join(repoA, "src", "index.mjs")],
  })
  assert.ok(blockA && blockA.startsWith(WORK_STATE_REINJECT_PREFIX), "应产出工作状态块")
  assert.match(blockA, /repo-a\/docs\/batches\/2026-11-28-a\.md/)
  assert.match(blockA, /子仓 A 在途任务/)
  assert.doesNotMatch(blockA, /repo-b/, "不得混入未触达兄弟子仓")

  // 2) 多子仓且无 hintPaths：不乱猜，降级返回 null
  const blockNone = await workStateBlock({ cwd: ws, boundary: ws })
  assert.equal(blockNone, null)

  // 3) 锚落在单项目内层子目录（repo-a/src）：严守 boundary 不向上越界，返回 null
  const blockInner = await workStateBlock({ cwd: join(repoA, "src"), boundary: join(repoA, "src") })
  assert.equal(blockInner, null)

  // 4) 容器仅含唯一带 manifest 子项目时：即使无 hintPaths 也能命中
  const singleWs = mkdtempSync(join(tmpdir(), "ws-single-child-"))
  t.after(() => removeTempDirBestEffort(singleWs))
  const onlyChild = join(singleWs, "only-repo")
  mkdirSync(join(onlyChild, "docs", "batches"), { recursive: true })
  writeFileSync(join(onlyChild, "PROJECT-MANIFEST.json"), MANIFEST)
  writeFileSync(join(onlyChild, "docs", "batches", "2026-11-28-only.md"), OPEN_BATCH)
  const blockOnly = await workStateBlock({ cwd: singleWs, boundary: singleWs })
  assert.ok(blockOnly && blockOnly.includes("only-repo/docs/batches/2026-11-28-only.md"))
})

test("collectWorkStateHintPaths 从 _graphFullReadFiles 与历史 tool_calls 提取路径", () => {
  const agent = { _graphFullReadFiles: new Set(["thincoder/src/a.mjs"]) }
  const flat = [
    {
      role: "assistant",
      tool_calls: [
        { function: { name: "read", arguments: JSON.stringify({ path: "thincoder/src/b.mjs" }) } },
        { function: { name: "advisor", arguments: JSON.stringify({ batchDoc: "thincoder/docs/batches/x.md", paths: ["thincoder/src/c.mjs"] }) } },
      ],
    },
  ]
  const hints = collectWorkStateHintPaths(agent, flat)
  assert.deepEqual(new Set(hints), new Set([
    "thincoder/src/a.mjs",
    "thincoder/src/b.mjs",
    "thincoder/docs/batches/x.md",
    "thincoder/src/c.mjs",
  ]))
})

test("planning-next-moves 提示词最末段包含硬性禁止调用工具收口句", () => {
  const checklist = loadPlanningChecklist()
  const prompt = buildPlanningPromptMessage({
    trigger: "compaction",
    goal: "测试任务",
    tasks: [{ id: "1", subject: "步骤1", status: "in_progress" }],
    canSyncTask: true,
    checklist,
  })
  const tail = prompt.slice(-220)
  assert.match(tail, /严禁调用任何工具/, "规划步消息最末尾必须强化纯文本禁调工具铁律")
  assert.match(tail, /<task_sync>/, "末行禁令须兼容 <task_sync> 纯文本标签")
})
