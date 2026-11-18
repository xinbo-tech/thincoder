/**
 * M4 验证：构造超长历史，触发真实压缩。
 * 运行: node scripts/verify-compress.mjs
 *
 * 机读线按轮嵌套（外层每元素是一轮 `{ messages }`，消息上无 `turn`）：造线按轮造，
 * 读与量都在拍平视图上（`flattenHistory`）。
 */
import { createProvider } from "@thincoder/core/provider/index.mjs"
import { loadConfig } from "@thincoder/core/config.mjs"
import { compressIfNeeded, estimateTokens } from "@thincoder/core/context.mjs"
import { beginTurn, pushReal, flattenHistory } from "@thincoder/core/context-push.mjs"

const config = loadConfig()
const provider = createProvider(config.provider)

const agent = { provider, history: [] }

// 构造 ~30 条带工具调用链的长历史（一轮一个轮元素）
beginTurn(agent)
pushReal(agent, { role: "user", content: "帮我重构项目的配置加载模块" })
pushReal(agent, { role: "assistant", content: "好的，我先看一下现有代码。" })
for (let i = 0; i < 10; i++) {
  beginTurn(agent)
  pushReal(agent, {
    role: "assistant",
    content: null,
    tool_calls: [
      { id: `call_${i}`, type: "function", function: { name: "read", arguments: JSON.stringify({ path: `src/file${i}.mjs` }) } },
    ],
  })
  pushReal(agent, {
    role: "tool",
    tool_call_id: `call_${i}`,
    content: `1\t// file${i}.mjs 的内容\n2\t` + "x".repeat(500),
  })
  pushReal(agent, { role: "assistant", content: `看完了 file${i}.mjs，发现第 ${i} 个问题。` })
}
beginTurn(agent)
pushReal(agent, { role: "user", content: "继续" })

const before = estimateTokens(flattenHistory(agent.history))
console.log(`压缩前: ${flattenHistory(agent.history).length} 条消息 / ${agent.history.length} 轮, 约 ${before} tokens`)

// 非对话面随本回合暂存那一份（`extras` 必填、无缺省——忘传即抛，不把 system ∥ tools 记 0）；本脚本不发请求，故无暂存 ⇒ `{}`。
const compressed = await compressIfNeeded(agent, 500, {}, agent._ctxBasis?.overhead ?? {}) // 阈值设 500 强制触发
console.log(`压缩触发: ${compressed}`)
const after = flattenHistory(agent.history)
console.log(`压缩后: ${after.length} 条消息 / ${agent.history.length} 轮, 约 ${estimateTokens(after)} tokens`)

// 压缩摘要住 A 段 `compaction-summary` 格，不进机读线 —— 线上每条都是对话。
const slots = Array.isArray(agent._inject) ? agent._inject : []
const summaryMsg = slots.find((m) => typeof m?.content === "string" && m.content.includes("前文摘要"))
if (!summaryMsg) {
  console.error("FAIL: 未找到压缩摘要（应在 agent._inject 的 compaction-summary 格）")
  process.exit(1)
}
console.log("--- 压缩摘要 ---")
console.log(summaryMsg.content.slice(0, 600))

// 结构校验：拍平视图上不得有孤儿 tool 消息（前面必须有带 tool_calls 的 assistant）
for (let i = 0; i < after.length; i++) {
  const m = after[i]
  if (m.role === "tool") {
    const prev = after[i - 1]
    const ok = prev && (prev.role === "tool" || prev.tool_calls?.some((tc) => tc.id === m.tool_call_id))
    if (!ok) {
      console.error(`FAIL: 孤儿 tool 消息 at flat index ${i}`)
      process.exit(1)
    }
  }
}
console.log("PASS: 结构完整，无孤儿 tool 消息")
process.exit(0)