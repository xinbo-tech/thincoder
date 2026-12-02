/**
 * explore-distill.mjs — End-of-run exploration distillation (CONTEXT-COMPACTION.md §6.9 H1, 2026-08-23). 2026-09-05 module-split: moved verbatim out of
 * context.mjs (524 > 500 hard limit). The main agent's machine line is flooded by inline
 * step-by-step exploration (read/grep/...). At run end we distill THIS run's exploration
 * tool-results into one semantic summary note that replaces them in the machine line,
 * while agent._fullHistory (the human line) stays untouched. Call form = session continuation
 * (prefix reuse · §6.15): system + `history[0, lastBlockEnd)` verbatim messages + one tail
 * instruction — built by the single-source constructor compress-form.mjs#buildCompressMessages
 * (no second builder · D2); the declaration face (systemPrompt / tools) rides `extras` from the
 * call point, same source as the turn request. VS Code adapter = thincoder-vscode/src/explore-distill.mjs.
 */

import { chat } from "./provider/index.mjs"
import { buildCompressMessages } from "./compress-form.mjs"
import { estimateTokens, rebaseMeasured } from "./token-window.mjs"
// 压缩/蒸馏请求形的来源面（AGENT-LOOP.md §5.5.4）：当下 provider 名与 spec 由本调用点显式传给构造器。
import { specForModel } from "./model-specs.mjs"
import { isThinkingRequest } from "./think-off.mjs"
// 拍平投影与位置换算（写面单点档）：本档只读投影、写回落在在途轮的内层。
import { flattenHistory, flatIndexOf, INJECT_SLOTS, turnBlockOf } from "./context-push.mjs"

function activeCompactionSummaryOf(agent) {
  const summaryAt = INJECT_SLOTS.indexOf("compaction-summary")
  const slot = Array.isArray(agent?._inject) ? agent._inject[summaryAt] : null
  if (typeof slot?.content === "string" && slot.content) return slot.content
  const ck = agent?._compactCheckpoint?.compactionSummary
  return typeof ck === "string" && ck ? ck : null
}

/** Read-only knowledge tools counted as "exploration" (execute writes files → never exploration). */
export const EXPLORE_TOOLS = new Set([
  "read", "grep", "glob", "ls", "code_search", "doc_search", "repo_graph",
])

/** Summary prompt for turning a burst of exploration results into a semantic summary. */
export const EXPLORE_SUMMARY_PROMPT = `You are distilling the read-only exploration already present in the preceding messages of this request.

Those preceding read, grep, glob, ls, code_search, doc_search, and repo_graph results are the exploration. Nothing follows this instruction, so do not report the exploration log as empty when those results are present.

Summarize only facts those results actually show: what was found, where (files, directories, symbols), and the key conclusions. Do not list tool calls mechanically. Drop raw dumps and repeated lines. Mark anything those results do not verify as "unverified".

This request ends at the last read-only exploration block. Later edits, batch or ledger changes, verification, and the final answer are absent. Do not state batch status, ledger status, or whether the task is finished. Later messages stay in history and override this summary.

Use bullet points.
`

const EXPLORATION_SUMMARY_HEAD = "[Exploration summary — historical evidence only; later messages in this turn override this summary]"

/** Names of tool calls that happen after the distilled exploration and therefore stay authoritative. */
function laterAuthorityLine(history, cut) {
  const names = []
  for (const message of history.slice(cut)) {
    if (message?.role !== "assistant" || !Array.isArray(message.tool_calls)) continue
    for (const call of message.tool_calls) {
      const name = toolCallName(call)
      if (name && !names.includes(name)) names.push(name)
    }
  }
  return names.length === 0
    ? ""
    : `\n[Later actions remain in history and override this summary: ${names.join(", ")}]`
}

/** tool_calls name across both stored shapes ({function:{name}} and flat {name}). */
function toolCallName(tc) {
  return tc?.function?.name ?? tc?.name ?? ""
}

/** Tool that produced a tool-result message (falls back to its owner assistant's tool_call). */
function toolResultName(msg, ownerToolCalls) {
  if (typeof msg?.name === "string" && msg.name) return msg.name
  const owner = (ownerToolCalls ?? []).find((tc) => tc.id === msg?.tool_call_id)
  return owner ? toolCallName(owner) : ""
}

/**
 * Find the pure-exploration "assistant(tool_calls)→tool…" pair blocks added since `start`.
 * A block is explorable only when EVERY tool call AND every tool result in it is an exploration
 * tool — mixed blocks (read + edit in one turn) stay untouched, or we'd orphan the edit pairing.
 */
function findExplorationBlocks(history, start) {
  const blocks = []
  let i = start
  while (i < history.length) {
    const m = history[i]
    if (m?.role === "assistant" && Array.isArray(m.tool_calls) && m.tool_calls.length > 0) {
      let j = i + 1
      while (j < history.length && history[j]?.role === "tool") j++
      const toolMsgs = history.slice(i + 1, j)
      const allCallsExplore = m.tool_calls.every((tc) => EXPLORE_TOOLS.has(toolCallName(tc)))
      const allResultsExplore = toolMsgs.length > 0 && toolMsgs.every((t) => EXPLORE_TOOLS.has(toolResultName(t, m.tool_calls)))
      if (allCallsExplore && allResultsExplore) {
        blocks.push({ start: i, end: j, messages: history.slice(i, j), toolCount: toolMsgs.length })
      }
      i = j
    } else {
      i++
    }
  }
  return blocks
}

/**
 * Core (shared) distillation: replace this run's pure-exploration pair blocks with a single
 * "[Exploration summary]" note placed where the first block was. Returns a NEW history array,
 * or null when there is nothing to shrink (<3 exploration results / LLM failure). Pairing-safe:
 * whole assistant→tool blocks are removed, so no orphan tool_calls/tool can survive.
 */
async function distillExplorations(history, start, provider, signal, agent, depth, extras) {
  if (!Array.isArray(history) || history.length - start < 2) return null
  const blocks = findExplorationBlocks(history, start)
  const resultCount = blocks.reduce((n, b) => n + b.toolCount, 0)
  if (resultCount < 3) return null

  // 切点 = 本 run 末块的 `end`（与替换面同一 blocks 数组——不新增第二处切割判据）。请求前缀 =
  // tools 声明 + system + `[0, lastBlockEnd)`——皆回合请求已建缓存面（§6.15）；未命中面 =
  // 尾部指令一条（+ ≤255 块对齐残余）。
  const cut = blocks.at(-1).end

  let summary
  try {
    const spec = specForModel(provider?.model)
    // 模型语义参数逐调用下发（2026-12-03 批，台账 #133）：蒸馏要关思考（`thinking: null`，族别 off 标记）
    // 且继承会话其余设置——它们不再是 provider 克隆上的字段（`distillerModelParams` 同时供
    // `isThinkingRequest` 判据与 `opts.modelParams` 一个对象）。
    const distillerModelParams = { ...(agent?.modelParams ?? {}), thinking: null }
    // Silent by design (D11): thinking:null and no onToken/onReasoning — this internal
    // distillation must not stream to the frontend. signal propagates user cancellation.
    // 会话续写形态（§6.15 / D-CC21）：messages 由单源构造器 buildCompressMessages 产出（不设第二构造
    // 点）；tools 取与回合请求同一声明面（**不带** tool_choice——实测该参数使服务端丢弃 tools 区）；
    // 不覆盖 reasoningEffort ⇒ 与回合侧同源（v3 形态）。extras 缺省 ⇒ 退化面 1（无 system / 无 tools）。
    // 前缀缓存对齐：已压缩会话的回合请求在 `system` 之后紧跟 `compaction-summary` 格，蒸馏透传同一条
    // 生效摘要（未压缩会话为 `null`），避免从第 1 条消息起击穿 KV Prefix Cache（摘要本身不参与累积）。
    const resp = await chat({ ...provider }, {
      // 会话设置（模型窗口声明 ∥ 档位上限）——蒸馏调用的窗口封顶与会话同源（2026-12-03 批）。
      settings: agent?.config,
      // 来源面（AGENT-LOOP.md §5.5.4）：当前 provider 名与当下 spec 由本调用点显式传入，构造器不补默认。
      // 模型语义参数同处下发：与 `isThinkingRequest` 判据同一个对象（不另算一份）。
      modelParams: distillerModelParams,
      messages: buildCompressMessages(
        history,
        cut,
        extras?.systemPrompt,
        EXPLORE_SUMMARY_PROMPT,
        activeCompactionSummaryOf(agent),
        provider?.name,
        spec,
        isThinkingRequest(distillerModelParams, spec),
        Array.isArray(extras?.tools) && extras.tools.length > 0,
        { sessionHead: agent?._sessionHead, retained: agent?._retained, turnBlock: turnBlockOf(agent) },
      ),
      tools: extras?.tools,
      signal,
      // TRACES.md §6.1 D-TR4：轨迹元数据增补——kind=distill（探索蒸馏面——agent 元数据透出；
      // depth 经 summarizeRunExplorations 参数透传——agent.mjs 主作用域传入）
      logCtx: {
        stage: "distill", child: agent?._logId ?? null, kind: "distill",
        role: agent?._role ?? null, depth: depth ?? null,
        session: agent?._sessionStart ?? null, cwd: agent?.cwd,
        traces: agent?.config?.traces?.enabled !== false,
      },
    })
    summary = resp?.content
  } catch {
    return null // N3: never block the run's return or lose history — original results stay
  }
  if (!summary) return null

  const drop = new Set()
  for (const b of blocks) for (let k = b.start; k < b.end; k++) drop.add(k)
  const note = {
    role: "user",
    content: `${EXPLORATION_SUMMARY_HEAD}\n${summary}${laterAuthorityLine(history, cut)}`,
  }
  const next = []
  let inserted = false
  for (let k = 0; k < history.length; k++) {
    if (drop.has(k)) {
      if (!inserted) { next.push(note); inserted = true }
      continue
    }
    next.push(history[k])
  }
  return next
}

/**
 * End-of-run exploration distillation (runAgent's final return). Shrinks the MACHINE line
 * (agent.history) only; agent._fullHistory is never touched. Triggers when this run added ≥3
 * exploration tool results; on LLM failure it silently keeps the original history (N3).
 * The distillation itself is silent and never streams (D11); `callbacks.onDistilled` fires
 * ONLY after the replacement actually lands (never on no-op/failure) — callers persist the
 * compressed session (SEND-STALL-DISTILL §2.3).
 * `extras` = 前缀面（{ systemPrompt, tools }——调用点透传、与回合请求同源 · §6.15）；缺省 ⇒ 退化面 1。
 * 射程 = 外层最后一个轮元素的内层（`CONTEXT-COMPACTION.md` §1.1）——本轮探索只在本轮自己那一截里发生；
 * 定稿写回也是原位改那一轮的内层数组，外层元素与其它轮一条动。
 */
export async function summarizeRunExplorations(agent, callbacks, signal, depth = 0, extras) {
  const turns = Array.isArray(agent.history) ? agent.history : []
  const last = turns.at(-1)
  const innerLen = Array.isArray(last?.messages) ? last.messages.length : 0
  if (innerLen === 0) return
  const before = flattenHistory(turns)
  const turnStart = before.length - innerLen
  const measuredEnd = agent._usageAt ? flatIndexOf(turns, agent._usageAt) : before.length
  const next = await distillExplorations(before, turnStart, agent.provider, signal, agent, depth, extras)
  if (!next) return
  last.messages = next.slice(turnStart)
  // 基线按 §3.1 **重定，不归零**：蒸馏是「替换非删除」——被换掉的那些块与替换上来的那条注记各取
  // `estimateTokens`，差就是这一步在实测尺上的差。剪辑后仍属旧前缀的消息按身份找回，其后的第一个位置
  // 即新的 `_usageAt`（与压缩同一条重定规则）。
  const kept = new Set(next)
  const dropped = before.filter((m) => !kept.has(m))
  const note = next.find((m) => typeof m.content === "string" && m.content.startsWith("[Exploration summary]"))
  rebaseMeasured(agent, estimateTokens(dropped), note ? estimateTokens([note]) : 0, { before, measuredEnd })
  // The compressed machine line must reach the disk: the run's own save already happened,
  // so without this hook the async distill would leave the session un-compressed on exit.
  callbacks.onDistilled?.()
}
