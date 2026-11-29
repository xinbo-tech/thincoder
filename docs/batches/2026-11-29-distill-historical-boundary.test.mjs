import test from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { tmpdir } from "node:os"

import { createAgent } from "../../thincoder-core/agent.mjs"
import { summarizeRunExplorations, EXPLORE_SUMMARY_PROMPT } from "../../thincoder-core/explore-distill.mjs"

function startCaptureServer(replyContent) {
  const bodies = []
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (chunk) => { raw += chunk })
    req.on("end", () => {
      bodies.push(JSON.parse(raw))
      res.writeHead(200, { "content-type": "text/event-stream" })
      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: replyContent }, finish_reason: null }] })}\n\n`)
      res.write(`data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }] })}\n\n`)
      res.write("data: [DONE]\n\n")
      res.end()
    })
  })
  return new Promise((done) => {
    server.listen(0, "127.0.0.1", () => done({
      port: server.address().port,
      bodies,
      close: () => new Promise((finish) => { server.closeAllConnections?.(); server.close(() => finish()) }),
    }))
  })
}

test("探索之后的收口动作留在历史里，蒸馏摘要不能冒充当前状态", async (t) => {
  const stub = await startCaptureServer("§1 进行中。§6 为空。台账仍在途。")
  t.after(() => stub.close())
  const agent = createAgent({
    provider: { name: "stub", model: "qwen3.8-27b", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" },
    tools: [],
    config: { agent: { mode: "tiny" }, traces: { enabled: false } },
    cwd: tmpdir(),
    history: [{
      messages: [
        { role: "user", content: "31/32 做完了吗，做完了收口" },
        {
          role: "assistant",
          content: "",
          tool_calls: [
            { id: "r1", type: "function", function: { name: "read", arguments: "{\"path\":\"batch.md\"}" } },
            { id: "r2", type: "function", function: { name: "grep", arguments: "{\"pattern\":\"DSV41\"}" } },
            { id: "r3", type: "function", function: { name: "read", arguments: "{\"path\":\"ops.md\"}" } },
          ],
        },
        { role: "tool", tool_call_id: "r1", name: "read", content: "§1 进行中\n§6 为空" },
        { role: "tool", tool_call_id: "r2", name: "grep", content: "DSV41_MAX_NEW_TOKENS=393216" },
        { role: "tool", tool_call_id: "r3", name: "read", content: "运维档正文" },
        {
          role: "assistant",
          content: "",
          tool_calls: [{ id: "e1", type: "function", function: { name: "edit", arguments: "{\"path\":\"ops.md\"}" } }],
        },
        { role: "tool", tool_call_id: "e1", name: "edit", content: "Edited ops.md" },
        {
          role: "assistant",
          content: "",
          tool_calls: [{ id: "b1", type: "function", function: { name: "batch", arguments: "{\"action\":\"close\"}" } }],
        },
        { role: "tool", tool_call_id: "b1", name: "batch", content: "batch: §1 status line → 「已收口」" },
        { role: "assistant", content: "收口完成。#31、#32 都已核销。" },
      ],
    }],
  })

  await summarizeRunExplorations(agent, {}, undefined, 0, { systemPrompt: "SYS", tools: [] })

  const instruction = stub.bodies[0].messages.at(-1).content
  assert.match(instruction, /Do not state batch status, ledger status/)
  assert.equal(instruction, EXPLORE_SUMMARY_PROMPT)

  const flat = agent.history[0].messages
  const summary = flat.find((message) => String(message.content).startsWith("[Exploration summary"))
  assert.match(summary.content, /historical evidence only/)
  assert.match(summary.content, /Later actions remain in history and override this summary: edit, batch/)
  assert.equal(flat.at(-1).content, "收口完成。#31、#32 都已核销。")
  assert.ok(flat.some((message) => message.role === "tool" && message.content.includes("已收口")))
  assert.equal(flat.filter((message) => message.role === "tool" && message.name === "read").length, 0)
})
