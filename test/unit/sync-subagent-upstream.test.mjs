/**
 * sync-subagent-upstream.test.mjs — 同步子代理（sync: true）不挂载 notify_parent 且执行器 fail-closed 拒入队单测。
 *
 * 覆盖：
 *  1. `assembleFamilyTools` 在 `depth > 0 && sync === true` 时各非 consult 角色均不挂载 `notify_parent`，
 *     `sync === false`（异步子代理）保持挂载。
 *  2. `parentChannelTool.execute` 对 `upstream.sync === true` 返回 error、不写 `parent._childUpstream`、
 *     不触发 `upstreamWaiting(parent)` / `wakeAsyncWaiters(parent)`。
 *  3. `upstream.sync === false`（异步子代理）的 `ask` 仍正常入队并唤醒等待栓。
 */
import test from "node:test"
import assert from "node:assert/strict"

import { assembleFamilyTools } from "../../thincoder-core/agent/family-tools.mjs"
import { prepareRun } from "../../thincoder-core/agent/setup.mjs"
import { beginTurn } from "../../thincoder-core/context.mjs"
import { parentChannelTool, upstreamWaiting } from "../../thincoder-core/agent-tools/parent-channel.mjs"

test("assembleFamilyTools omits notify_parent for sync subagents and keeps it for async subagents", async () => {
  const cases = [
    { role: "explore", engineering: false },
    { role: "explore", engineering: true },
    { role: "coder", engineering: false },
    { role: "eng-coder", engineering: true, batchDoc: "/tmp/batch.md" },
    { role: "eng-designer", engineering: true, batchDoc: "/tmp/batch.md" },
  ]
  for (const cfg of cases) {
    const syncTools = await assembleFamilyTools({ depth: 1, ...cfg, sync: true })
    assert.equal(
      syncTools.some((t) => t.name === "notify_parent"),
      false,
      `sync ${cfg.role} (eng=${cfg.engineering}) must not mount notify_parent`,
    )

    const asyncTools = await assembleFamilyTools({ depth: 1, ...cfg, sync: false })
    assert.equal(
      asyncTools.some((t) => t.name === "notify_parent"),
      true,
      `async ${cfg.role} (eng=${cfg.engineering}) must keep notify_parent`,
    )
  }
})

test("parentChannelTool refuses sync subagents without queuing or waking parent, while async ask queues and wakes", () => {
  let woke = 0
  const parent = {
    history: [],
    _asyncWaiters: [() => { woke += 1 }],
  }

  // Sync child call is refused fail-closed — no queue pollution, no ghost wakeup
  const syncChild = { _upstream: { parent, label: "explore#1", sync: true } }
  const syncOut = JSON.parse(parentChannelTool.execute(
    { kind: "ask", message: "Which design doc wins?" },
    { depth: 1, agent: syncChild },
  ))
  assert.equal(syncOut.status, "error")
  assert.match(syncOut.error, /synchronous/i)
  assert.equal(upstreamWaiting(parent), false)
  assert.equal(parent._childUpstream, undefined)
  assert.equal(woke, 0)

  // Async child call queues and wakes parent waiter normally
  const asyncChild = { _upstream: { parent, label: "coder#2", sync: false } }
  const asyncOut = JSON.parse(parentChannelTool.execute(
    { kind: "ask", message: "Confirm API breaking change?" },
    { depth: 1, agent: asyncChild },
  ))
  assert.equal(asyncOut.status, "queued")
  assert.equal(upstreamWaiting(parent), true)
  assert.equal(woke, 1)
})

test("prepareRun forwards agent._upstream.sync into toolSchemas", async () => {
  const mkAgent = (sync) => {
    const a = {
      cwd: process.cwd(),
      config: { agent: {}, model: { name: "test-model", contextWindow: 128000 } },
      tools: [],
      history: [],
      systemPrompt: "sys",
      _role: "explore",
      _upstream: { parent: { history: [] }, label: "explore#1", sync },
    }
    beginTurn(a)
    return a
  }

  const syncPrep = await prepareRun(mkAgent(true), "inspect", {}, { depth: 1 })
  const syncNames = new Set(syncPrep.toolSchemas.map((s) => s.function?.name))
  assert.equal(syncNames.has("notify_parent"), false, "sync prepareRun must exclude notify_parent from toolSchemas")

  const asyncPrep = await prepareRun(mkAgent(false), "inspect", {}, { depth: 1 })
  const asyncNames = new Set(asyncPrep.toolSchemas.map((s) => s.function?.name))
  assert.equal(asyncNames.has("notify_parent"), true, "async prepareRun must keep notify_parent in toolSchemas")
})
