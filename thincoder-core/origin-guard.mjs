/**
 * origin-guard.mjs — 跨 provider 历史来源的判据单点（机制正文 = `docs/core/design/AGENT-LOOP.md` §5.5）。
 *
 * 三端一个判据，实现只此一处：
 *  ① 打标 `tagOriginProvider`：消息出生点（`thincoder-core/context-push.mjs` 的 `pushReal`，真实消息的唯一入口）给
 *     `role === "assistant"` 的消息写产出它的 provider 名；
 *  ② 隔离 `quarantineForeignOrigin`：请求装配的每个构造点按来源隔离异 provider 回声，并给 `required`、思考开且携带
 *     工具声明的请求里缺 `reasoning_content` 键的 assistant 消息补上空串（缺键才是 400 的来源，空串是合法占位）；
 *  ③ 补来源 `fillOriginFromSlot`：`applySession` 装回旧线（无标记）时按槽 `activeProvider` 补会话级来源。
 *
 * 标记 `originProvider` 是仅本地字段（与 `ts` 同级），出线前由 `escape.mjs` 的 `stripLocalMessageFields` 剥掉。
 * 只记名字、不记族：判据只问「是不是同一个 provider 产出」；当前族要什么回声从当下的 spec 读（§5.5.5）。
 *
 * 隔离表（§5.5.5）：
 *  - 无标记、当前 provider 名不可得、来源相同 ⇒ 来源隔离不动；它们仍受下方缺键补空串判据约束；
 *  - 来源不同、当前族 `reasoningEcho === "required"`、且该消息带 `tool_calls` ⇒ 退掉工具调用；
 *  - 来源不同、其余情形 ⇒ 删 `reasoning_content` 与 `tool_calls[].extra_content`，文本与工具调用保留；
 *  - 任一条 assistant 无正文、无非空回声、无工具调用 ⇒ 整条退出本次请求副本，不看来源、不看这条消息这回有没有被改过；
 *  - `required` + 思考开 + 携带工具声明 ⇒ 缺 `reasoning_content` 键的 assistant 补空串，正文与工具轮都保留。
 * 行序 = 来源两支 → 空轮退场 → 缺键补空串：要被丢掉的那条不该先被记一次补键。
 *
 * 读数（§5.5.6）：`strippedEcho` = 删掉的私有字段处数；`retiredToolRounds` = 异源退轮条数；
 * `filledMissingEcho` = 补空串的条数；`droppedEmptyAssistant` = 空 assistant 退场条数；
 * `origins` = 入参里出现过的来源 provider 名（去重、按名排序）。读数非零时记 `llm:origin-quarantine`。
 *
 * 纪律：`quarantineForeignOrigin` 与 `fillOriginFromSlot` 零 IO、不改入参消息对象
 * （copy-on-write：没有一条被改过时 `messages` / `history` 就是入参本身，有改动时只有被改的那几条 / 那一轮是新对象）。
 * `thinkingMode` 与 `toolsDeclared` 是 `quarantineForeignOrigin` 的必填布尔判据，缺参或非布尔在入口点名抛错。
 * `tagOriginProvider` 是**出生点的就地打标**（§5.5.4 写行）：`pushReal` 传进来的正是那条新消息，打标与它给 `ts` 打点是同一形体。
 * `logOriginQuarantine` 是 fire-and-forget 事件面（住 `thincoder-core/log.mjs`），构造点的返回值仍是消息数组，两形调用面零改。
 */
import { logEvent } from "./log.mjs"

/**
 * 打标（就地，与 `pushReal` 给 `ts` 打点是同一形体）：`role === "assistant"` 的消息写 `originProvider = providerName`。
 * provider 名不可得（`undefined` ∥ 空串）⇒ 不打标，原消息不动——出生点没有判据可写，就不写一个猜的名字。
 * 返回入参消息本身（就地改过或原样），调用点按需取用。
 */
export function tagOriginProvider(msg, providerName) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) return msg
  if (msg.role !== "assistant") return msg
  if (typeof providerName !== "string" || providerName === "") return msg
  msg.originProvider = providerName
  return msg
}

/**
 * 隔离（§5.5.5 隔离表）：先处理异来源私有字段，再对完整历史补缺键。零 IO、不改入参消息对象。
 * 返回 `{ messages, reading }`。`thinkingMode` 与 `toolsDeclared` 必须显式传入布尔值；构造器不替调用方猜请求形态。
 */
export function quarantineForeignOrigin(messages, { providerName, spec, thinkingMode, toolsDeclared } = {}) {
  if (typeof thinkingMode !== "boolean") {
    throw new Error(`quarantineForeignOrigin: thinkingMode 必填且必须是布尔值——实收 ${JSON.stringify(thinkingMode)}`)
  }
  if (typeof toolsDeclared !== "boolean") {
    throw new Error(`quarantineForeignOrigin: toolsDeclared 必填且必须是布尔值——实收 ${JSON.stringify(toolsDeclared)}`)
  }
  const reading = { strippedEcho: 0, retiredToolRounds: 0, filledMissingEcho: 0, droppedEmptyAssistant: 0, origins: [] }
  if (!Array.isArray(messages)) return { messages, reading }
  const present = new Set()
  for (const m of messages) {
    if (m && typeof m === "object" && typeof m.originProvider === "string" && m.originProvider) present.add(m.originProvider)
  }
  reading.origins = [...present].sort()
  const current = typeof providerName === "string" && providerName ? providerName : ""
  const required = spec?.reasoningEcho === "required"
  const enforceEchoKey = required && thinkingMode && toolsDeclared
  let out = null
  for (let i = 0; i < messages.length; i += 1) {
    const m = messages[i]
    if (!m || typeof m !== "object" || Array.isArray(m) || m.role !== "assistant") {
      if (out !== null) out.push(m)
      continue
    }
    const origin = typeof m.originProvider === "string" ? m.originProvider : ""
    // 异源 = 当前 provider 之外产出的回声；无标记与同源都不是异源。
    const foreign = Boolean(current && origin && origin !== current)
    let next = m
    let changed = false
    if (foreign) {
      if ("reasoning_content" in next) {
        const { reasoning_content, ...rest } = next
        next = rest
        reading.strippedEcho += 1
        changed = true
      }
      if (Array.isArray(next.tool_calls)) {
        let extra = 0
        const tool_calls = next.tool_calls.map((tc) => {
          if (!tc || typeof tc !== "object" || !("extra_content" in tc)) return tc
          const { extra_content, ...rest } = tc
          extra += 1
          return rest
        })
        if (extra > 0) {
          reading.strippedEcho += extra
          next = { ...next, tool_calls }
          changed = true
        }
        if (required && next.tool_calls.length > 0) {
          const { tool_calls, ...pure } = next
          next = pure
          reading.strippedEcho += 1
          reading.retiredToolRounds += 1
          changed = true
        }
      }
    }
    // 空 assistant 是服务端会拒的请求形（`assistant must not be empty`）：判据挂在消息本身，
    // 不挂在「这条消息这回有没有被改过」上。关思考打开旧会话时没有补键动作（`enforceEchoKey` 为假），
    // 旧版本留下的空轮照样要退出请求副本——否则它会带着 `content: null` 上街。
    // 它排在补键之前：要被丢掉的消息不该先被记一次补键。
    const hasContent = (typeof next.content === "string" && next.content !== "")
      || (Array.isArray(next.content) && next.content.length > 0)
    const hasEcho = typeof next.reasoning_content === "string" && next.reasoning_content !== ""
    const hasTools = Array.isArray(next.tool_calls) && next.tool_calls.length > 0
    if (!hasContent && !hasEcho && !hasTools) {
      if (out === null) out = messages.slice(0, i)
      reading.droppedEmptyAssistant += 1
      continue
    }
    // 缺键才是缺陷（#2647 真机读数）：`required` + 思考开 + 携带工具声明的请求里，每条 assistant 都要带键。
    // 手里没有原文就写空串——空串是合法的「没有原文」编码，缺键才会被 400 打回；正文与工具轮都保留，
    // 不再退轮（退轮只会白丢上下文，旧消息还要靠这一行补键才能上街）。键已是字符串（含空串）则不动。
    if (enforceEchoKey && typeof next.reasoning_content !== "string") {
      next = { ...next, reasoning_content: "" }
      reading.filledMissingEcho += 1
      changed = true
    }
    if (changed) {
      if (out === null) out = messages.slice(0, i)
      out.push(next)
    } else if (out !== null) out.push(m)
  }
  return { messages: out === null ? messages : out, reading }
}

/**
 * 补来源（§5.5.4 补行）：槽 `activeProvider` 是**非空字符串**且与运行态 `agent.provider.name` 不同时，给无标记的 assistant
 * 消息补 `originProvider = slotProvider`。空串与缺键都是「没有会话级证据」，一律不补；运行态名不可得时同样不补
 * （没有「谁跟谁不同」可比，补来源就成了猜）。
 * 入参 = 机读线本身（外层每个元素是一轮 `{ messages }`，见 `context-push.mjs` 头注），返回值同形。copy-on-write 分两层：
 * 没有一条被改过时返回入参数组本身（同一引用）；某一轮有改动时只换那一轮的 `{ messages }` 对象与它的内层副本，其余轮元素与消息仍是原对象。
 */
export function fillOriginFromSlot(history, { slotProvider, runtimeProviderName } = {}) {
  if (!Array.isArray(history)) return history
  const slot = typeof slotProvider === "string" ? slotProvider : ""
  const runtime = typeof runtimeProviderName === "string" ? runtimeProviderName : ""
  if (!slot || !runtime || slot === runtime) return history
  let out = null
  for (let t = 0; t < history.length; t += 1) {
    const turn = history[t]
    const messages = Array.isArray(turn?.messages) ? turn.messages : null
    if (!messages) continue
    let inner = null
    for (let i = 0; i < messages.length; i += 1) {
      const m = messages[i]
      if (!m || typeof m !== "object" || Array.isArray(m) || m.role !== "assistant") continue
      if (typeof m.originProvider === "string" && m.originProvider) continue
      if (inner === null) inner = messages.slice()
      inner[i] = { ...m, originProvider: slot }
    }
    if (inner) {
      if (out === null) out = history.slice()
      out[t] = { ...turn, messages: inner }
    }
  }
  return out === null ? history : out
}

/**
 * 读数留痕（§5.5.6）：隔离读数非零时记一条 `llm:origin-quarantine` 事件，字段 = 构造点、当前 provider 名与读数。
 * 读数为零（没有一条被隔离）时不写事件——零读数不是一次隔离。fire-and-forget：`logEvent` 自身静默降级，主流程零影响。
 */
export function logOriginQuarantine({ site, providerName, reading } = {}) {
  if (!reading) return
  const strippedEcho = Number(reading.strippedEcho) || 0
  const retiredToolRounds = Number(reading.retiredToolRounds) || 0
  const filledMissingEcho = Number(reading.filledMissingEcho) || 0
  if (strippedEcho === 0 && retiredToolRounds === 0 && filledMissingEcho === 0) return
  logEvent("llm:origin-quarantine", {
    site,
    provider: typeof providerName === "string" && providerName ? providerName : undefined,
    strippedEcho,
    retiredToolRounds,
    filledMissingEcho,
    droppedEmptyAssistant: Number(reading.droppedEmptyAssistant) || 0,
    origins: Array.isArray(reading.origins) ? reading.origins.join(",") : "",
  })
}
