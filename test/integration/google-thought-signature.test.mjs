/**
 * Google 通道的两条历史回放兜底（`PROVIDER.md` §6.24）：
 *  ① 缺思考签名的 functionCall 用官方哨兵补位——换 provider 续跑、会话截断压缩后的历史里没有真签名，
 *     不补就是 400 `Function call … is missing a thought_signature`（现场读数 2026-12-01 gemini-4-neon）。
 *  ② 工具结果名按声明面 id 表恢复——旧会话/异 provider 历史的 `name` 常缺、id 也不是 `<name>_<N>`。
 * 纯函数面：零网络、零临时仓，只喂消息数组。
 */
import { test } from "node:test"
import assert from "node:assert/strict"

import { convertMessages, SKIP_THOUGHT_SIGNATURE } from "../../thincoder-core/provider/google.mjs"

const partsOf = (contents) => contents.flatMap((c) => c.parts ?? [])
const callsOf = (contents) => partsOf(contents).filter((p) => p.functionCall)

test("Google 回放：无签名的 functionCall 首个 part 补官方哨兵", () => {
  const contents = convertMessages([
    { role: "user", content: "do it" },
    { role: "assistant", content: "", tool_calls: [{ id: "read_0", type: "function", function: { name: "read", arguments: "{}" } }] },
  ])
  const call = callsOf(contents)[0]
  assert.equal(call.thoughtSignature, SKIP_THOUGHT_SIGNATURE, `缺签名必须补哨兵：${JSON.stringify(call)}`)
})

test("Google 回放：真签名逐字回带，不被哨兵覆盖", () => {
  const contents = convertMessages([
    { role: "user", content: "do it" },
    {
      role: "assistant",
      content: "",
      tool_calls: [{
        id: "read_0",
        type: "function",
        function: { name: "read", arguments: "{}" },
        extra_content: { google: { thought_signature: "sig-real" } },
      }],
    },
  ])
  assert.equal(callsOf(contents)[0].thoughtSignature, "sig-real")
})

test("Google 回放：同一步的并行后续调用不带签名（官方示例同形）", () => {
  const contents = convertMessages([
    { role: "user", content: "do both" },
    {
      role: "assistant",
      content: "",
      tool_calls: [
        { id: "read_0", type: "function", function: { name: "read", arguments: "{}" } },
        { id: "grep_1", type: "function", function: { name: "grep", arguments: "{}" } },
      ],
    },
  ])
  const calls = callsOf(contents)
  assert.equal(calls[0].thoughtSignature, SKIP_THOUGHT_SIGNATURE, "首个调用要有签名位")
  assert.equal("thoughtSignature" in calls[1], false, `并行后续调用不带签名字段：${JSON.stringify(calls[1])}`)
})

test("Google 回放：缺 name 的工具结果按声明面 id 表恢复名字", () => {
  const contents = convertMessages([
    { role: "user", content: "do it" },
    { role: "assistant", content: "", tool_calls: [{ id: "call_abc123", type: "function", function: { name: "bash", arguments: "{}" } }] },
    { role: "tool", tool_call_id: "call_abc123", content: "done" },
  ])
  const res = partsOf(contents).find((p) => p.functionResponse)
  assert.equal(res?.functionResponse?.name, "bash", `结果名必须取声明面：${JSON.stringify(res)}`)
})

test("Google 回放：名字三面都取不到时丢该条结果并继续，不整轮抛错", () => {
  const contents = convertMessages([
    { role: "user", content: "do it" },
    { role: "assistant", content: "", tool_calls: [{ id: "read_0", type: "function", function: { name: "read", arguments: "{}" } }] },
    { role: "tool", tool_call_id: "call_orphan", content: "orphan" },
    { role: "tool", tool_call_id: "read_0", content: "kept" },
  ])
  const names = partsOf(contents).filter((p) => p.functionResponse).map((p) => p.functionResponse.name)
  assert.deepEqual(names, ["read"], `孤儿结果退出本次请求副本，配对的仍在：${JSON.stringify(names)}`)
})
