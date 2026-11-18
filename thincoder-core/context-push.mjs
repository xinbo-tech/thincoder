/**
 * context-push.mjs — 消息双线写入单点 ∥ 请求装配单点（写缝面 · 自 `context.mjs` 迁出 · 2026-10-01 core 拆分批 #755 ∥ #786；
 * 2026-11-17 context-usage-reading 批改为「机读线按轮嵌套 + 注入三段」——设计 = `docs/core/design/CONTEXT-COMPACTION.md` §1.1）。
 *
 * 一个档管两件事：消息怎么进线（`beginTurn` ∥ `pushReal` ∥ `pushInject` ∥ `setInject` ∥ `retain` ∥ `pushRecord`）、
 * 怎么出线（`assembleRequestMessages` ∥ `flattenHistory`）。两向各一个实现点，消费面不自拼。
 *
 * 机读线形状：外层每个元素是一轮 `{ messages: Message[] }`，内层是该轮自己的消息；外层只有这一种元素。
 * 轮的位置由结构给出（第 k 轮 = 外层第 k 个元素），消息上不带 `turn`，也不另立下标账。
 *
 * 注入一条都不落 `agent.history`，按存活期分三段（判据与格位表 = 设计档 §1「注入的三段：按存活期分」）：
 *   A 当前状态 → `agent._inject`（固定 12 格，写即覆盖；`INJECT_SLOTS` 的次序即装配次序，
 *     唯一例外 = `compaction-summary` 一格，它装配在对话之前）
 *   B 一次性事件 → `agent._pendingInject`（回合结束时由调用方清空）
 *   C 累积内容 → `agent._retained`（按名字追加、同名替换）
 *
 * 人读线 `agent._fullHistory` 与记录存储仍由真实消息双写（`appendHumanLine` 是它们的单点）；`pushRecord`
 * 只写人读线、机读线零触——它不再构造假载体去复用 `pushReal`（占位依赖：机读线那一半一旦多写一处，
 * 弃数组承接就悄悄丢一条，而没有任何断言看得见）。
 */

/** A 段格位闭集（次序 = 装配次序，唯一例外 = `compaction-summary` 一格装配在对话之前）。
 *  一格一个写入方，格位才替代得了消息上的身份字段。 */
export const INJECT_SLOTS = Object.freeze([
  "compaction-summary", "tasks", "plan", "work-state", "env", "peer", "os", "manifest", "time", "mode", "turn-domain", "editor",
])

/**
 * 起一个轮元素（run 入口调用一次，续跑而外层为空时同样调用）。
 * 轮界与账界是同一件事：`agent/run-start.mjs` 的 `beginTurnRecord` 与建账同一个位置、同一个条件。
 */
export function beginTurn(agent) {
  if (!Array.isArray(agent.history)) agent.history = []
  agent.history.push({ messages: [] })
}

/**
 * 人读线三段（档内私有）：`ts` 打点 ∥ 记录存储追加（`_recordStore?.append`——SESSION.md §6.14）∥ 尾窗驱逐。
 * `pushReal` 与 `pushRecord` 共用它——两条入口各写一半的历史到此为止。
 * 追加失败不阻断回合（独立 try/catch——尽力面 N-S6；store 内部另置 degraded 并停写）。
 */
function appendHumanLine(agent, msg) {
  if (!Array.isArray(agent._fullHistory)) agent._fullHistory = []
  if (msg && msg.ts === undefined) msg.ts = Date.now()
  agent._fullHistory.push(msg)
  try { agent._recordStore?.append(msg) } catch { /* 尽力面：落盘失败不阻断回合（N-S6） */ }
  const win = agent._historyWindow
  if (win > 0 && agent._fullHistory.length > win) {
    agent._fullHistory.splice(0, agent._fullHistory.length - win)
  }
}

/**
 * pushReal — the single entry point for REAL conversation messages.
 * 真实消息（用户输入、模型回复、工具结果、多模态图像）追加到**外层最后一个轮元素**的内层 `messages`，
 * 并双写入人读线 `agent._fullHistory` 与记录存储（`appendHumanLine`）。
 *
 * 它只做这一件事：不读任何账、不判轮界、不起轮元素——外层为空即这一轮没有起点，属编码错误，抛出而不就地补一个
 * （就地补出来的轮元素会把两条不相干的对话并进同一轮，而没有任何断言看得见）。
 * 消息时间戳（SESSION.md §6.9）在此打一次；`ts` 是仅本地字段，发送前由 `stripLocalMessageFields` 剥掉。
 */
export function pushReal(agent, msg) {
  const last = Array.isArray(agent?.history) ? agent.history.at(-1) : null
  if (!last || !Array.isArray(last.messages)) {
    throw new Error("pushReal: agent.history has no turn element — start one with beginTurn at the run entry")
  }
  appendHumanLine(agent, msg)
  last.messages.push(msg)
}

/**
 * pushInject — B 段（一次性事件）：进 `agent._pendingInject`，不进人读线、不进机读线。
 * 条目形 = 消息 `{ role, content }`（`role` 缺省时按 `"user"` 的既有注入形态补上——三段载体里装的都是消息）。
 * 回合收尾时由调用方清空队列；清的是投递副本，异步结果的账本 `_pendingAsyncResults` 一条不动。
 */
export function pushInject(agent, msg) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) {
    throw new Error(`pushInject: a message object { role, content } is required — got ${JSON.stringify(msg)}`)
  }
  if (!Array.isArray(agent._pendingInject)) agent._pendingInject = []
  agent._pendingInject.push(msg.role === undefined ? { role: "user", ...msg } : msg)
}

/**
 * setInject — A 段（当前状态）：把第 `slot` 格写成 `{ role: "user", content, transient: true }`。
 * 有旧的就地覆盖、没有就占格；`content` 为空（`null` ∥ `undefined` ∥ 空串）⇒ 该格写成 `null`（清掉旧值）。
 * `slot` 必填、无默认、且在 `INJECT_SLOTS` 闭集内：默认一格就是替调用方决定它往哪儿写，写错名字则静默丢状态。
 */
export function setInject(agent, slot, content) {
  const at = INJECT_SLOTS.indexOf(slot)
  if (at < 0) {
    throw new Error(`setInject: unknown slot ${JSON.stringify(slot)} — one of ${INJECT_SLOTS.join(" | ")} is required (no default)`)
  }
  if (!Array.isArray(agent._inject)) agent._inject = []
  agent._inject[at] = typeof content === "string" && content.length > 0
    ? { role: "user", content, transient: true }
    : null
}

/**
 * retain — C 段（累积内容）：按名字追加；同名替换那一条，不动别的条目。
 * 条目形 = `{ name, message: { role: "user", content } }`（`assembleRequestMessages` 取 `message`）。
 */
export function retain(agent, name, content) {
  if (typeof name !== "string" || !name) {
    throw new Error(`retain: a non-empty entry name is required (no default) — got ${JSON.stringify(name)}`)
  }
  if (!Array.isArray(agent._retained)) agent._retained = []
  const message = { role: "user", content: typeof content === "string" ? content : String(content ?? "") }
  const at = agent._retained.findIndex((e) => e?.name === name)
  if (at >= 0) agent._retained[at] = { name, message }
  else agent._retained.push({ name, message })
}

/**
 * pushRecord — 人读线留档记录单点（消化生命周期面 · #726；机器线零触）。
 * `ts` 打点 ∥ 记录存储追加 ∥ 尾窗驱逐三面与 `pushReal` 同源（`appendHumanLine`）；`agent.history` 一条不写。
 * 未绑定（`_recordStore` 缺）⇒ 人读线追加照常 ∥ 存储分支空转（零抛——模式 F 零回归）；
 * 载体缺位（无活跃会话）⇒ 零动作（零抛——日志归端侧）。
 */
export function pushRecord(agent, record) {
  if (!agent || typeof agent !== "object") return
  appendHumanLine(agent, record)
}

/**
 * flattenHistory — 拍平的只读投影（单点）。外层按序，每个元素的 `messages` 按内层顺序展开。
 * 一次性读点（收一个数组、当场用完）传它的结果；跨调用水位不用它（位置 = `{ turn, msg }`）。
 * 非轮元素（不是 `{ messages: [...] }`）说明线上的形状坏了 —— 抛出并点名那一位，不静默跳过：
 * 跳过会让「少了几条消息」与「本来就没有」在读数上同形。
 */
export function flattenHistory(history) {
  const out = []
  const list = Array.isArray(history) ? history : []
  for (let i = 0; i < list.length; i++) {
    const messages = list[i]?.messages
    if (!Array.isArray(messages)) {
      throw new Error(`flattenHistory: element ${i} is not a turn { messages: [...] } — the machine line must be nested by turn`)
    }
    for (const m of messages) out.push(m)
  }
  return out
}

/** 外层轮元素的条数（拍平条数与轮数不是同一个量：数 `length` 数到的是轮数）。 */
function turnCount(history) {
  return Array.isArray(history) ? history.length : 0
}

function messagesOf(history, turn) {
  const messages = Array.isArray(history) ? history[turn]?.messages : null
  return Array.isArray(messages) ? messages : []
}

/**
 * flatIndexOf — 位置 `{ turn, msg }` → 拍平下标（两向换算之一，另一向 = `positionOf`；两向同住一档）。
 * 喂 `splitHistory` 的 `protectFrom`、比水位先后都用它。非法位置抛出并点名，不夹到边界。
 */
export function flatIndexOf(history, pos) {
  if (!pos || typeof pos !== "object" || Array.isArray(pos)) {
    throw new Error(`flatIndexOf: a position { turn, msg } is required (no default) — got ${JSON.stringify(pos)}`)
  }
  const { turn, msg } = pos
  if (!Number.isInteger(turn) || turn < 0 || turn > turnCount(history)) {
    throw new Error(`flatIndexOf: invalid turn ${JSON.stringify(turn)} (0..${turnCount(history)})`)
  }
  if (!Number.isInteger(msg) || msg < 0 || msg > messagesOf(history, turn).length) {
    throw new Error(`flatIndexOf: invalid msg ${JSON.stringify(msg)} in turn ${turn} (0..${messagesOf(history, turn).length})`)
  }
  let n = 0
  for (let i = 0; i < turn; i++) n += messagesOf(history, i).length
  return n + msg
}

/**
 * positionOf — 拍平下标 → 位置 `{ turn, msg }`（`applyCompression` 收的仍是两个整数下标，函数体开头换算一次）。
 * 三档：`0` ⇒ `{ turn: 0, msg: 0 }`；等于拍平总条数 ⇒ 线尾 `{ turn: 外层轮元素数, msg: 0 }`；
 * 小于 0 或大于总条数 ⇒ 抛出并点名该参数——夹一下就把越界算成合法切点。
 */
export function positionOf(history, flatIndex) {
  const total = flatIndexOf(history, { turn: turnCount(history), msg: 0 })
  if (!Number.isInteger(flatIndex) || flatIndex < 0 || flatIndex > total) {
    throw new Error(`positionOf: invalid flat index ${JSON.stringify(flatIndex)} (0..${total})`)
  }
  if (flatIndex === 0) return { turn: 0, msg: 0 }
  if (flatIndex === total) return { turn: turnCount(history), msg: 0 }
  let remaining = flatIndex
  for (let i = 0; i < turnCount(history); i++) {
    const len = messagesOf(history, i).length
    if (remaining < len) return { turn: i, msg: remaining }
    remaining -= len
  }
  throw new Error(`positionOf: flat index ${flatIndex} is past the end (${total} messages)`)
}

/**
 * assembleRequestMessages — 请求消息的**唯一构造点**（system → C → 压缩摘要 → 对话 → A 其余 11 格 → B）。
 * 次序的理由：稳定前缀 = `system` ∥ C ∥ 压缩摘要 ∥ 对话——C 只在装技能时变，压缩摘要只在压缩时变，对话只追加；
 * A 其余的格里有每回合都变的（`time` ∥ `env`），B 每回合进出。把它们放到尾部，变化的格只落在请求尾部，
 * 缓存前缀不因它们失效。
 * `compaction-summary` 是这条前缀规则的唯一例外：它代表被摘要覆盖的那段最早历史，语义位置在对话开头，
 * 排在对话之后就成了一条「比全部真实对话都新」的消息。例外只此一格，因此按格名摘这一个格，
 * 不另立「哪几格该提前」的名单——闭集次序表仍是唯一顺序源。
 * 角色不补：A 与 C 的条目已经是 `role: "user"` 的消息；不换角色，也不新造第二条 `system`。
 * `stripLocalMessageFields`（`thincoder-core/escape.mjs`）在压平之后、格式分发之前剥本地字段——
 * 这与「载体项不新造身份字段」是同一条：剥离表本批不新增项，多一枚未登记字段就是严格 provider 的 400。
 */
export function assembleRequestMessages(agent, { systemPrompt } = {}) {
  // 三个载体各自判「在不在」（`Array.isArray`）再逐格判「空不空」（`if (m)`）：缺前者，`_inject` 为 `null`
  // 时取下标与遍历当场抛；缺后者，没写过的格是 `null`，会照样进请求。
  const summaryAt = INJECT_SLOTS.indexOf("compaction-summary")
  const slots = Array.isArray(agent?._inject) ? agent._inject : []
  const out = [{ role: "system", content: systemPrompt }]
  for (const entry of Array.isArray(agent?._retained) ? agent._retained : []) {
    if (entry?.message) out.push(entry.message)
  }
  // 压缩摘要：会话历史流的头部（`system` 与累积段之后、对话第一条消息之前）
  if (slots[summaryAt]) out.push(slots[summaryAt])
  for (const m of flattenHistory(agent?.history)) out.push(m)
  for (let i = 0; i < slots.length; i += 1) {
    if (slots[i] && i !== summaryAt) out.push(slots[i])
  }
  for (const m of Array.isArray(agent?._pendingInject) ? agent._pendingInject : []) out.push(m)
  return out
}
/**
 * 槽里的机读线两形态归一（设计档 §1.1「槽与迁移」）——**两条装回路径共用的唯一实现点**
 * （核 `session-lifecycle.mjs` 的 `applySession` 与端侧 `thincoder-vscode/src/agent/setup.mjs` 都调它）：
 *  - 已是嵌套轮（某个元素带 `messages` 数组）⇒ 逐元素归一，白名单只有 `messages`——**按原样装回，不筛不丢**；
 *  - 扁平消息数组（本批之前的槽）⇒ 按消息上的 `turn` 分组重建轮元素，随后删掉该字段；
 *    没有 `turn` 的那批旧注入跟前面那一轮同轮、原样留下（不筛、不丢弃、不重建）。
 * 空 ∥ 非数组 ⇒ 空数组（「槽里没有机读线」与「空机读线」在调用方同形）。
 * 为什么必须有这一步：装配面（`flattenHistory`）只认 `{ messages }` 轮元素，扁平数组送进去当场抛。
 */
export function normalizeMachineLine(raw) {
  const list = Array.isArray(raw) ? raw : []
  if (list.some((entry) => Array.isArray(entry?.messages))) {
    return list.map((turn) => ({ messages: Array.isArray(turn?.messages) ? turn.messages : [] }))
  }
  const turns = []
  let current = null
  for (const m of list) {
    if (!m || typeof m !== "object") continue
    const label = Number.isInteger(m.turn) ? m.turn : null
    if (!current || (label !== null && label !== current.label)) {
      current = { label: label ?? turns.length, messages: [] }
      turns.push(current)
    }
    const copy = { ...m }
    delete copy.turn
    current.messages.push(copy)
  }
  return turns.map((turn) => ({ messages: turn.messages }))
}