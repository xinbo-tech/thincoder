/**
 * Google 渠道的搜索接地（`PROVIDER.md` §6.32）：`providers[].grounding === true` 时请求带
 * `google_search` 内置工具，响应里的 `groundingMetadata` 收成 `result.grounding`。
 * 纯函数面：请求三段走导出的 `buildToolList` / `buildToolConfig`，响应段喂假 SSE 流——零网络。
 * 与 functionDeclarations 同发必须带 `toolConfig.includeServerSideToolInvocations` 是上游实测约束
 * （2026-12-01 gemini-4-neon：不带即 400「Please enable tool_config.include_server_side_tool_invocations」）。
 */
import { test } from "node:test"
import assert from "node:assert/strict"

import { buildToolList, buildToolConfig, GOOGLE_SEARCH_TOOL, parseGeminiStream } from "../../thincoder-core/provider/google.mjs"

const DECLS = [{ functionDeclarations: [{ name: "noop", description: "", parameters: { type: "object", properties: {} } }] }]

/** 假 SSE 响应：body 可异步迭代，每个元素是一段事件文本（模拟分块）。 */
function fakeStream(events) {
  return {
    body: {
      async *[Symbol.asyncIterator]() {
        for (const e of events) yield Buffer.from(`data: ${JSON.stringify(e)}\n\n`)
      },
    },
  }
}

const usage = { promptTokenCount: 3, candidatesTokenCount: 7, totalTokenCount: 10 }

test("接地开：tools 列表 = 工具声明 + 内置搜索工具", () => {
  const list = buildToolList(DECLS, true)
  assert.equal(list.length, 2)
  assert.deepEqual(list[0], DECLS[0])
  assert.deepEqual(list[1], GOOGLE_SEARCH_TOOL)
  assert.deepEqual(list[1], { google_search: {} })
})

test("接地关：tools 列表原样，不含内置搜索工具", () => {
  for (const off of [false, undefined, null]) {
    const list = buildToolList(DECLS, off)
    assert.deepEqual(list, DECLS, `grounding=${String(off)} 不得带 google_search`)
  }
})

test("无工具声明时只发内置搜索工具；两者都无 ⇒ null（字段不落）", () => {
  assert.deepEqual(buildToolList(null, true), [{ google_search: {} }])
  assert.equal(buildToolList(null, false), null)
})

test("toolConfig：接地开且给了 tool_choice ⇒ 两键并存", () => {
  const cfg = buildToolConfig("auto", true)
  assert.deepEqual(cfg, { functionCallingConfig: { mode: "AUTO" }, includeServerSideToolInvocations: true })
})

test("toolConfig：只开接地 ⇒ 只带 includeServerSideToolInvocations", () => {
  assert.deepEqual(buildToolConfig(undefined, true), { includeServerSideToolInvocations: true })
})

test("toolConfig：只给 tool_choice ⇒ 原行为零变；两样都无 ⇒ null", () => {
  assert.deepEqual(buildToolConfig("required", false), { functionCallingConfig: { mode: "ANY" } })
  assert.equal(buildToolConfig(undefined, false), null)
})

test("响应接地：queries / 来源按 URL 去重累积，supports 逐条保留", async () => {
  const chunks = [
    {
      candidates: [{
        content: { parts: [{ text: "西班牙夺冠。" }] },
        groundingMetadata: {
          webSearchQueries: ["euro 2024 winner"],
          groundingChunks: [{ web: { uri: "https://a.example/x", title: "a.example" } }],
          groundingSupports: [{ segment: { startIndex: 0, endIndex: 6, text: "西班牙夺冠。" }, groundingChunkIndices: [0] }],
        },
      }],
    },
    {
      candidates: [{
        content: { parts: [{ text: "来源如上。" }] },
        groundingMetadata: {
          webSearchQueries: ["euro 2024 winner", "spain vs england score"],
          groundingChunks: [
            { web: { uri: "https://a.example/x", title: "a.example" } },
            { web: { uri: "https://b.example/y", title: "b.example" } },
            { web: { uri: "https://no-title.example/z" } },
          ],
          groundingSupports: [{ segment: { startIndex: 7, endIndex: 12, text: "来源如上。" }, groundingChunkIndices: [1, 2] }],
        },
        finishReason: "STOP",
      }],
      usageMetadata: usage,
    },
  ]
  const result = await parseGeminiStream(fakeStream(chunks), {})
  assert.equal(result.content, "西班牙夺冠。来源如上。")
  assert.deepEqual(result.grounding.queries, ["euro 2024 winner", "spain vs england score"], "同一查询只记一次")
  assert.deepEqual(result.grounding.sources, [
    { uri: "https://a.example/x", title: "a.example" },
    { uri: "https://b.example/y", title: "b.example" },
    { uri: "https://no-title.example/z", title: "" },
  ], "同 URL 只留一条；缺 title 归空串")
  assert.equal(result.grounding.supports.length, 2)
  assert.deepEqual(result.grounding.supports[1].chunkIndices, [1, 2])
  assert.equal(result.finishReason, "stop")
})

test("响应无 groundingMetadata ⇒ grounding 为 null（未搜索的轮不伪造来源）", async () => {
  const result = await parseGeminiStream(fakeStream([
    { candidates: [{ content: { parts: [{ text: "hi" }] }, finishReason: "STOP" }], usageMetadata: usage },
  ]), {})
  assert.equal(result.grounding, null)
  assert.equal(result.content, "hi")
})
