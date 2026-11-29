import test from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { createAgent } from "../../thincoder-core/agent.mjs"
import { setInject, assembleRequestMessages } from "../../thincoder-core/context-push.mjs"
import { summarizeRunExplorations } from "../../thincoder-core/explore-distill.mjs"
import { wrapShellCommandForUtf8, bashTool } from "../../thincoder-core/tools/bash.mjs"
import { taskTool } from "../../thincoder-core/agent-tools/task.mjs"

function startCaptureServer(replyContent = "Distilled summary bullet.") {
  const bodies = []
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (c) => { raw += c })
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
      close: () => new Promise((fin) => { server.closeAllConnections?.(); server.close(() => fin()) }),
    }))
  })
}

test("explore-distill 在已压缩会话透传 compaction-summary，前缀与回合请求逐字节一致（未压缩会话仍不插）", async (t) => {
  const stub = await startCaptureServer()
  t.after(() => stub.close())

  const provider = {
    name: "stub",
    model: "deepseek-chat",
    baseURL: `http://127.0.0.1:${stub.port}`,
    apiKey: "sk-test",
  }
  const makeExploreTurn = () => ({
    messages: [
      { role: "user", content: "检查状态行刷新链" },
      {
        role: "assistant",
        content: "",
        tool_calls: [
          { id: "c1", type: "function", function: { name: "read", arguments: "{\"path\":\"a.mjs\"}" } },
          { id: "c2", type: "function", function: { name: "grep", arguments: "{\"pattern\":\"onUsage\"}" } },
          { id: "c3", type: "function", function: { name: "read", arguments: "{\"path\":\"b.mjs\"}" } },
        ],
      },
      { role: "tool", tool_call_id: "c1", name: "read", content: "file a contents" },
      { role: "tool", tool_call_id: "c2", name: "grep", content: "grep matches" },
      { role: "tool", tool_call_id: "c3", name: "read", content: "file b contents" },
      { role: "assistant", content: "已完成排查" },
    ],
  })

  // 1) 已压缩会话：_inject[compaction-summary] 存在 → distill 与 assembleRequestMessages 共享前缀 [0] system + [1] summary
  const summaryText = "# Handover — 已压缩会话摘要"
  const compressedAgent = createAgent({
    provider,
    tools: [],
    config: { agent: { mode: "normal" }, traces: { enabled: false } },
    cwd: tmpdir(),
    history: [makeExploreTurn()],
  })
  setInject(compressedAgent, "compaction-summary", summaryText)
  compressedAgent._compactCheckpoint = { compactionSummary: summaryText, turnsCovered: 1 }

  const turnMsgs = assembleRequestMessages(compressedAgent, { systemPrompt: "SYS_PROMPT", toolsDeclared: false })
  await summarizeRunExplorations(compressedAgent, {}, undefined, 0, { systemPrompt: "SYS_PROMPT", tools: [] })

  assert.equal(stub.bodies.length, 1)
  const distillMsgs = stub.bodies[0].messages
  assert.equal(distillMsgs[0].role, "system")
  assert.equal(distillMsgs[0].content, turnMsgs[0].content)
  assert.equal(distillMsgs[1].role, "user")
  assert.equal(distillMsgs[1].content, summaryText, "已压缩会话蒸馏请求必须在 [1] 携带同一条 compaction-summary 以对齐 KV 前缀缓存")
  assert.equal(distillMsgs[1].content, turnMsgs[1].content)

  // 2) 未压缩会话：不插 summary，[1] 直接是历史首条 user 消息
  const freshAgent = createAgent({
    provider,
    tools: [],
    config: { agent: { mode: "normal" }, traces: { enabled: false } },
    cwd: tmpdir(),
    history: [makeExploreTurn()],
  })
  await summarizeRunExplorations(freshAgent, {}, undefined, 0, { systemPrompt: "SYS_PROMPT", tools: [] })
  assert.equal(stub.bodies.length, 2)
  const freshDistillMsgs = stub.bodies[1].messages
  assert.equal(freshDistillMsgs[0].role, "system")
  assert.equal(freshDistillMsgs[1].content, "检查状态行刷新链")
})

test("wrapShellCommandForUtf8 按执行器族正确包装 cmd 与 powershell，非 win32 原样返回", () => {
  assert.equal(wrapShellCommandForUtf8("echo hi", null, "linux"), "echo hi")
  assert.equal(wrapShellCommandForUtf8("echo hi", "powershell", "darwin"), "echo hi")

  assert.equal(wrapShellCommandForUtf8("echo hi", "cmd.exe", "win32"), "chcp 65001 >nul && echo hi")
  assert.match(
    wrapShellCommandForUtf8("node -v", "powershell", "win32"),
    /^\[Console\]::InputEncoding = \[Console\]::OutputEncoding = \$OutputEncoding = \[System\.Text\.UTF8Encoding\]::new\(\$false\); node -v$/,
  )
  assert.match(
    wrapShellCommandForUtf8("node -v", "pwsh.exe", "win32"),
    /^\[Console\]::InputEncoding = \[Console\]::OutputEncoding = \$OutputEncoding = \[System\.Text\.UTF8Encoding\]::new\(\$false\); node -v$/,
  )
  assert.equal(wrapShellCommandForUtf8("echo hi", "bash.exe", "win32"), "echo hi")
})

test("Windows PowerShell 下 bash 经管道输出中文与 Unicode 符号零乱码", { skip: process.platform !== "win32" }, async () => {
  const dir = mkdtempSync(join(tmpdir(), "bash-ps-utf8-"))
  const agent = createAgent({
    provider: { model: "deepseek-chat" },
    tools: [],
    config: { shell: "powershell", agent: { mode: "normal" } },
    cwd: dir,
    history: [],
  })
  const out = await bashTool.execute(
    {
      command: "node -e \"console.log(String.fromCharCode(0x2714, 0x20, 0x2460, 0x20, 0x4e2d, 0x6587, 0x6d4b, 0x8bd5))\" 2>&1 | Select-Object -Last 5",
    },
    { cwd: dir, agent, depth: 0 },
  )
  assert.match(out, /✔ ① 中文测试/, `PowerShell 管道输出不应出现乱码，实得：${out}`)
})

test("task 工具容错字符串化的 complete / items 参数与单字符串 complete", async () => {
  const agent = createAgent({
    provider: { model: "deepseek-chat" },
    tools: [taskTool],
    config: { agent: { mode: "normal" } },
    cwd: tmpdir(),
    history: [],
    tasks: [
      { title: "第一项", status: "in_progress" },
      { title: "第二项", status: "pending" },
    ],
  })

  // 模型把 complete 序列化为 JSON 数组字符串
  const r1 = await taskTool.execute({ complete: "[\"1\"]", start: "2" }, { agent, depth: 0 })
  assert.match(r1, /1\/2 done/)
  assert.deepEqual(
    agent.tasks.map((t) => [t.title, t.status]),
    [["第二项", "in_progress"], ["第一项", "done"]],
  )

  // 模型把 complete 传成单字符串 "all"
  const r2 = await taskTool.execute({ complete: "all" }, { agent, depth: 0 })
  assert.match(r2, /2\/2 done — all done/)

  // 模型把 items 序列化为 JSON 数组字符串
  const r3 = await taskTool.execute({
    items: JSON.stringify([{ title: "新任务", status: "in_progress" }]),
  }, { agent, depth: 0 })
  assert.match(r3, /0\/1 done/)
  assert.equal(agent.tasks[0].title, "新任务")
})
