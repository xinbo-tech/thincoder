/**
 * pending-task-no-pushback.test.mjs — 集成用例 CLI 59-1（`test/RTM.md` 故事 59「pending task 不拖回合」；
 * 判据 = `docs/core/design/AGENT-LOOP.md` §6「完成守卫」∥ §11 `D-AL30`）。
 *
 * 业务可观察结果（用户看到什么）：普通模式里模型留了一条没做完的清单项就收尾时，这一条消息只花
 * **两次**模型调用，用户不再被多问一轮；两次请求体里都没有 pending 提醒文案。
 *
 * 交互组件（全走真件）= 完成守卫（`thincoder-core/agent/completion.mjs` 的 `handleCompletion`）
 * ⟷ 调它的回合环（`thincoder-core/agent/turn-loop.mjs`）⟷ task 工具（`thincoder-core/agent-tools/task.mjs`
 * 的清单写入）⟷ 本机假 OpenAI SSE 端点；
 * 进入口 = CLI 会话里让模型调 `task` 留一条 pending 项后收尾。
 *
 * 验证层次：判的是**完成判定到请求体**这一段——请求次数恰好 2、两次请求体零提醒文案。
 * 不判 TUI 渲染层（本批渲染面零改），也不判清单内部结构（那是本批单测 U4 的面），两层不重复断言。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/pending-task-no-pushback.test.mjs`
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
// 收尾尽力面单源（`docs/core/design/TESTING.md` §4.6）：清理失败不判红整档，但要 visibility。
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { _resetLogsDirForTest, _setLogsDirForTest } from "../../thincoder-core/log.mjs"

// ---------- 夹具 ----------

const cwd = mkdtempSync(join(tmpdir(), "pending-task-int-"))
const logsDir = mkdtempSync(join(tmpdir(), "pending-task-int-logs-"))
_setLogsDirForTest(logsDir)
after(() => {
  _resetLogsDirForTest()
  removeTempDirBestEffort(cwd)
  removeTempDirBestEffort(logsDir)
})

/** 模型留下的那条清单项（收尾时仍是 pending —— 前提由 `agent.tasks` 判，不靠请求体）。 */
const PENDING_TITLE = "写交接报告"

/** 提醒文案的原文锚：退场的那条注入以它起头（`completion.mjs` 的 pending 分支）。
 *  该串在现行源档已零命中（除本档与 `test/rtm/loop.md`），所以它在今天的树上恒不命中——它的价值只在
 *  「有人把推回按原措辞加回来」时喊一声；**主判据是下面那条请求次数恰 2**（修前为 3）。 */
const REMINDER_ANCHOR = "you still have pending tasks"

/**
 * 一轮响应的形态：`{ content }` 纯正文 ∥ `{ tool }` 带一次 `task` 工具调用（参数 = 一条 pending 项）。
 */
const sseChunks = (reply) => {
  if (reply.tool) {
    const toolCalls = [{
      index: 0,
      id: "call_task_1",
      type: "function",
      function: { name: "task", arguments: JSON.stringify({ items: [{ title: PENDING_TITLE, status: "pending" }] }) },
    }]
    return [
      // 思考族（本夹具的模型 = deepseek-flash）的工具轮带推理原文：真服务端在思考模式下一定给；
      // 工具轮缺回声是缺陷（`docs/core/design/AGENT-LOOP.md` §5.4），夹具不模拟那一态。
      { choices: [{ delta: { reasoning_content: "record the pending item through the task tool", tool_calls: toolCalls }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: "tool_calls" }] },
    ]
  }
  return [
    { choices: [{ delta: { content: reply.content ?? "" }, finish_reason: null }] },
    { choices: [{ delta: {}, finish_reason: "stop" }] },
  ]
}

/** 假 OpenAI SSE 端点：第 N 次请求按 `script[N]` 回放（越界取末项），并把请求体留档。 */
const providerStub = (script) => {
  const requests = []
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (chunk) => { raw += chunk })
    req.on("end", () => {
      const turn = requests.length
      requests.push(raw)
      const reply = script[Math.min(turn, script.length - 1)]
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" })
      for (const chunk of sseChunks(reply)) res.write(`data: ${JSON.stringify(chunk)}\n\n`)
      res.write("data: [DONE]\n\n")
      res.end()
    })
  })
  return new Promise((done) => {
    server.listen(0, "127.0.0.1", () => done({
      port: server.address().port,
      requests,
      close: () => new Promise((finish) => { server.closeAllConnections?.(); server.close(() => finish()) }),
    }))
  })
}

/** 一次 CLI 会话夹具：真 `createAgent` + 本机假端点（隔离工作目录，注入面最小）。 */
async function session(t, script) {
  const agent = createAgent({
    provider: null,
    tools: [],
    config: { agent: { maxTurns: 10, planningNextMoves: false }, traces: { enabled: false } },
    cwd,
    history: [],
  })
  const stub = await providerStub(script)
  t.after(() => stub.close())
  agent.provider = { model: "deepseek-flash", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }
  return { agent, stub }
}

// ---------- 故事 59 一行 ----------

test("CLI 59-1 留一条 pending 项就收尾：只花两次模型调用，请求体里零 pending 提醒", { timeout: 60_000 }, async (t) => {
  const s = await session(t, [
    { tool: true },              // 1 模型调 task，留一条 pending 项
    { content: "交接报告没写，先交付" }, // 2 纯正文收尾
  ])

  const answer = await runAgent(s.agent, "把交接写一下", {})

  assert.equal(answer, "交接报告没写，先交付", "用户拿到答复，会话没有被推回去再来一轮")
  assert.equal(s.stub.requests.length, 2, "恰好两次模型调用：工具轮 + 收尾轮（修前是三次——收尾被 pending 提醒推回）")
  const reminded = s.stub.requests.filter((raw) => String(raw).includes(REMINDER_ANCHOR)).length
  assert.equal(reminded, 0, `两次请求体都不含 pending 提醒文案（实读 ${reminded} 次）`)
  // 前提不能是空的：收尾那一刻清单里确实还有一条 pending —— 否则上面两条会被「清单本来就空」绿掉。
  assert.equal(s.agent.tasks.filter((x) => x.status === "pending").length, 1,
    `收尾时清单里仍有 pending 项（实读 ${JSON.stringify(s.agent.tasks)}）`)
})
