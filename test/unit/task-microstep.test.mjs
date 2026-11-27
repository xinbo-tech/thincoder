import { test } from "node:test"
import assert from "node:assert/strict"
import { taskTool } from "../../thincoder-core/agent-tools/task.mjs"
import { assembleFamilyTools } from "../../thincoder-core/agent/family-tools.mjs"
import { subagentTool } from "../../thincoder-core/agent-tools/subagent.mjs"

test("taskTool preserves lightweight micro-step fields and echoes active step summary", async () => {
  const agent = { tasks: [] }
  const res = await taskTool.execute({
    items: [
      {
        title: "Refresh manuals-gap.md metrics",
        status: "in_progress",
        targets: ["docs/design/manuals-gap.md"],
        evidence: "peeked manuals/ (17 files) and manuals-gap.md §1/§3",
        verify: "doc_check(docs=['docs/design/manuals-gap.md'])",
      },
      {
        title: "Add dictionary section to v2-master-data-guide.md",
        status: "pending",
        targets: ["manuals/v2-master-data-guide.md"],
      },
    ],
  }, { agent, depth: 1 })

  assert.equal(agent.tasks.length, 2)
  assert.deepEqual(agent.tasks[0].targets, ["docs/design/manuals-gap.md"])
  assert.ok(agent.tasks[0].evidence.includes("manuals-gap.md"))
  assert.ok(res.includes("Task list updated: 0/2 done"))
  assert.ok(res.includes("Active step: Refresh manuals-gap.md metrics"))
  assert.ok(res.includes("targets: docs/design/manuals-gap.md"))
  assert.ok(res.includes("verify: doc_check"))
})

test("taskTool stays backward compatible with title/status only and warns gently on multiple in_progress", async () => {
  const agent = { tasks: [] }
  const res = await taskTool.execute({
    items: [
      { title: "Step 1", status: "in_progress" },
      { title: "Step 2", status: "in_progress" },
      { title: "Step 0", status: "done", result: "PASS 4/4" },
    ],
  }, { agent, depth: 1 })

  assert.equal(agent.tasks.length, 3)
  assert.equal(agent.tasks[2].result, "PASS 4/4")
  assert.ok(res.includes("Task list updated: 1/3 done"))
  assert.ok(res.includes("2 items are in_progress"))
})

test("normal mode removes role='plan' from subagent enum and refuses direct plan spawns", async () => {
  const family = await assembleFamilyTools({ depth: 0, engineering: false })
  const sub = family.find((t) => t.name === "subagent")
  assert.ok(sub, "subagent tool registered in normal mode")
  assert.deepEqual(sub.parameters.properties.role.enum, ["explore", "coder", "tester"])

  await assert.rejects(
    () => subagentTool.execute(
      { action: "spawn", role: "plan", goal: "plan something", scope: "read-only", async: false },
      { depth: 0, agent: { config: { agent: { engineering: false } } } },
    ),
    /role='plan' subagent is retired/,
  )
})

