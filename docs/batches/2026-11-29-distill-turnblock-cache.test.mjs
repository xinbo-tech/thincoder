import { test } from "node:test"
import assert from "node:assert/strict"

import { buildCompressMessages } from "../../thincoder-core/compress-form.mjs"
import {
  assembleRequestMessages,
  beginTurn,
  pushReal,
  retain,
  setInject,
  setSessionHead,
  turnBlockOf,
} from "../../thincoder-core/context-push.mjs"
import { loadPlanningChecklist } from "../../thincoder-core/agent/planning-step.mjs"

function makeAgent() {
  const agent = {
    history: [],
    _fullHistory: [],
    provider: { name: "deepseek", model: "deepseek-chat" },
  }
  retain(agent, "skill:demo", { role: "user", content: "[Skill: demo] body" })
  setInject(agent, "compaction-summary", "# Previous summary\n- kept")
  setInject(agent, "time", "[System reminder: current time is 2026-11-29 00:09]")
  setInject(agent, "mode", "[System reminder: AUTO mode is active]")
  setSessionHead(agent, "[System reminder: session head — cli · mode: normal · slot: 97]")
  return agent
}

test("蒸馏场景（末条 user 落在 middle 内）：buildCompressMessages 贴上 turnBlock，与 assembleRequestMessages 逐字节一致", () => {
  const agent = makeAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "第一轮需求" })
  pushReal(agent, { role: "assistant", content: "已完成第一轮。" })
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "先按1做。" })
  pushReal(agent, {
    role: "assistant",
    content: "开始只读探索",
    tool_calls: [{ id: "t1", type: "function", function: { name: "read", arguments: "{\"path\":\"a.mjs\"}" } }],
  })
  pushReal(agent, { role: "tool", tool_call_id: "t1", name: "read", content: "file body" })
  pushReal(agent, { role: "assistant", content: "总结完毕。" })

  const turnReq = assembleRequestMessages(agent, { systemPrompt: "SYS", toolsDeclared: true })
  const flat = agent.history.flatMap((t) => t.messages)
  // distill 切点 cut = 5（落在探索块末尾，最后一条 assistant 在 tailStart 之后，末条 user 在 index 2 < 5）
  const distillReq = buildCompressMessages(
    flat,
    5,
    "SYS",
    "DISTILL NOW",
    "# Previous summary\n- kept",
    "deepseek",
    null,
    false,
    true,
    { sessionHead: agent._sessionHead, retained: agent._retained, turnBlock: turnBlockOf(agent) },
  )

  // 前缀长度 = system(1) + retained(1) + compaction-summary(1) + flat[0..4](5) = 8 条
  assert.equal(distillReq.length, 9)
  for (let i = 0; i < 8; i++) {
    assert.deepEqual(
      { role: distillReq[i].role, content: distillReq[i].content, tool_calls: distillReq[i].tool_calls, tool_call_id: distillReq[i].tool_call_id },
      { role: turnReq[i].role, content: turnReq[i].content, tool_calls: turnReq[i].tool_calls, tool_call_id: turnReq[i].tool_call_id },
      `distill message[${i}] 必须与回合请求逐字节一致`,
    )
  }
  assert.ok(distillReq[3].content.includes("[System reminder: session head"), "首条真实 user 应贴 _sessionHead")
  assert.ok(distillReq[5].content.includes("[System reminder: current time"), "末条 user 应贴 turnBlock")
  assert.equal(flat[2].content, "先按1做。", "原始 history 末条 user 不得被原地修改")
  assert.equal(distillReq[8].content, "DISTILL NOW")
})

test("常规多轮压缩场景（末条 user 在 tail 中）：middle 内旧 user 绝不误贴 turnBlock", () => {
  const agent = makeAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "旧轮用户消息" })
  pushReal(agent, { role: "assistant", content: "旧轮回复" })
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "最新一轮用户消息" })
  pushReal(agent, { role: "assistant", content: "最新一轮回复" })

  const turnReq = assembleRequestMessages(agent, { systemPrompt: "SYS", toolsDeclared: true })
  const flat = agent.history.flatMap((t) => t.messages)
  // compress 切点 tailStart = 2（压缩旧轮 0..1，最新 user 在 index 2 >= tailStart）
  const compressReq = buildCompressMessages(
    flat,
    2,
    "SYS",
    "SUMMARIZE NOW",
    "# Previous summary\n- kept",
    "deepseek",
    null,
    false,
    true,
    { sessionHead: agent._sessionHead, retained: agent._retained, turnBlock: turnBlockOf(agent) },
  )

  // 前缀长度 = system(1) + retained(1) + compaction-summary(1) + flat[0..1](2) = 5 条
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(
      { role: compressReq[i].role, content: compressReq[i].content },
      { role: turnReq[i].role, content: turnReq[i].content },
      `compress message[${i}] 必须与回合请求逐字节一致`,
    )
  }
  assert.ok(compressReq[3].content.includes("[System reminder: session head"))
  assert.ok(!compressReq[3].content.includes("[System reminder: current time"), "末条 user 在 tail 时，旧 user 不得误贴 turnBlock")
})

test("单轮重合场景（headAt === turnAt 且在 middle 内）：先贴 sessionHead 再贴 turnBlock，与回合请求一致", () => {
  const agent = makeAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "唯一的用户消息" })
  pushReal(agent, {
    role: "assistant",
    content: "探索中",
    tool_calls: [{ id: "t1", type: "function", function: { name: "read", arguments: "{\"path\":\"a.mjs\"}" } }],
  })
  pushReal(agent, { role: "tool", tool_call_id: "t1", name: "read", content: "body" })

  const turnReq = assembleRequestMessages(agent, { systemPrompt: "SYS", toolsDeclared: true })
  const flat = agent.history.flatMap((t) => t.messages)
  const req = buildCompressMessages(
    flat,
    3,
    "SYS",
    "DISTILL",
    "# Previous summary\n- kept",
    "deepseek",
    null,
    false,
    true,
    { sessionHead: agent._sessionHead, retained: agent._retained, turnBlock: turnBlockOf(agent) },
  )
  assert.equal(req[3].content, turnReq[3].content)
  assert.ok(req[3].content.indexOf("session head") < req[3].content.indexOf("current time"))
})

test("planning-next-moves 提示词明确区分 question 工具名与 questions 数组参数", () => {
  const text = loadPlanningChecklist()
  assert.match(text, /调用 `question` 工具/, "应明确点名工具名为单数 question")
  assert.match(text, /`questions` 数组参数/, "应明确说明 questions 为参数名而非工具名")
})
