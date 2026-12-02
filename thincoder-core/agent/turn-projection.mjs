/**
 * agent/turn-projection.mjs — 跨轮成形（设计 = `docs/core/design/CONTEXT-COMPACTION.md` §1.1 ∥ §1.2 ∥
 * `docs/core/design/SESSION.md` §2；批次 = `docs/batches/2026-11-17-machine-line-snapshot.md`；台账 #2516）。
 *
 * 机读线不按轮记录重拼：线上本来就是一整轮的原消息。轮边界只有一个动作——删更早轮次的
 * `assistant(tool_calls)` 与它按 `tool_call_id` 配对的 `tool` 结果；该轮其余消息原对象、原顺序、原文本。
 * 最近 `agent.keepToolTurns` 轮（保留窗；0 ∥ 缺省 = 全部轮次不删）的工具调用与结果原样留在线上。轮的位置由结构给出：
 * 第 k 轮 = 外层第 k 个轮元素，在途轮 = 外层最后一个轮元素；消息上不带 `turn`，也不另立下标账。
 *
 * 本档三面：
 *  - 轮记录成形 `buildTurnRecord` ∥ `turnRecordMessages` ∥ `projectTurns`（`{ userRequest, finalResponse,
 *    taskState, toolProcess? }`——记录供人读回查与端侧 `_turns` 恢复，不展开进机读线）；
 *  - 计数面 `coveredTurnCount`（压缩当刻算已覆盖条数；判据按外层轮元素读——被切走的轮元素里内层非空的计数）；
 *  - 装配接缝 `registerCompletedTurn`：轮完成登记 + 离开保留窗那一轮的工具过程下线。
 *
 * 保留窗、两道预算与切片那一族（五个常量 ∥ 八个函数）实现在 `turn-tool-process.mjs`——本档按名取用并在
 * 原路径 re-export；轮事实账本与任务状态组装单列在 `turn-task-state.mjs`，本档按名取用并 re-export。
 *
 * 机读线在槽里只占一个键（`SESSION.md` §2）：`contextHistory` = 保存当刻那条线本身，`saveSession` 与
 * `applySession` 都不经本档。保留窗起点不靠运行期对象账：`retentionWindowStart` 与跨轮清理都按外层
 * 轮元素的位置读，装回后仍是同一条嵌套线 ⇒ 跨进程不变。
 *
 * 纪律：本档纯函数面零 IO、零抛、零全局态；不改写传入的消息对象（`pushReal` 的双线共享对象只读不写——
 * 清理只删数组项或换一个新对象）。
 */

// 账本 ∥ 事实 ∥ 状态串 ∥ 成败取形住在 `turn-task-state.mjs`（拆档理由见该档头注）；搬走的符号在下方原路径
// re-export——拆档不动调用方。本档从它取 `str` ∥ `capText` 与两条状态面函数。
import { buildTurnTaskState, capText, str, taskStateText } from "./turn-task-state.mjs"
export { TASK_STATE_MARK, buildTurnTaskState, createTurnLedger, noteTurnRunError, noteTurnToolFacts, taskStateText } from "./turn-task-state.mjs"
// 可回查位置（`evidence` 面）：会话事件日志按天分档——路径取自核日志单源，本档不自造路径。
// 清理 no-op 的留痕随「不删、不留痕」退场；todayLogPath 仍在记录面用
import { todayLogPath } from "../log.mjs"
// 拍平投影与位置换算（写面单点档）：本轮记录面只读投影、不写机读线。
import { flattenHistory, flatIndexOf } from "../context-push.mjs"
// 清理改变线上结构（删 / 换对象），实测基线按 §3.1 重定——与压缩、蒸馏、prune、shrink 同一把尺。
import { estimateTokens, rebaseMeasured } from "../token-window.mjs"
// 工具过程保留族（四个常量 ∥ 九个函数）住在 `turn-tool-process.mjs`——拆档理由见该档头注。
// 搬走的符号在本档原路径 re-export：拆档不动调用方，三个导入方（`context.mjs` ∥ `context-degrade.mjs` ∥
// `agent-tools/context.mjs`）一字不改。装配接缝仍在本档，故本档也按名取用它其中几个。
import { foldHintOf, isCallGroupStart, toolProcessLostOf, toolProcessOf, toolProcessWindow } from "./turn-tool-process.mjs"
export {
  FOLD_HINT_TOKENS, TOOL_PROCESS_DROP_MARK, TOOL_PROCESS_MSG_CHARS, TOOL_PROCESS_TURN_TOKENS,
  clampToolMessage, foldHintOf, isCallGroupStart,
  retentionWindowStart, toolProcessLostOf, toolProcessOf, toolProcessWindow, toolSliceOf, trimToolProcess,
} from "./turn-tool-process.mjs"

// ────────────────────────────── 轮记录与投影 ──────────────────────────────

/** 轮记录成形（`{ userRequest, finalResponse, taskState, toolProcess? }`——槽 `turns` 逐项形）。
 *  工具段只挂在保留窗内的轮记录上（§1.1）：空段不带键——键缺 = 这一轮的工具过程不在机读线上。 */
export function buildTurnRecord(ledger, facts = {}) {
  const finalResponse = capText(facts.finalResponse) || null
  const record = {
    userRequest: ledger?.userRequest ?? null,
    finalResponse,
    taskState: buildTurnTaskState(ledger, facts),
  }
  if (Array.isArray(facts.toolProcess) && facts.toolProcess.length > 0) record.toolProcess = facts.toolProcess
  return record
}

/** 一条轮记录的机读消息（用户请求 ∥ 工具段切片 ∥ 最终回复 ∥ 任务状态——顺序即记录面顺序）。
 *  工具段按消息逐条展开：切片里有几条发几条。它只用于记录面，**不展开进机读线**——
 *  线上本来就是那一轮的原消息（§1.1）；读向只读不写。 */
export function turnRecordMessages(record) {
  const out = []
  if (str(record?.userRequest)) out.push({ role: "user", content: record.userRequest })
  for (const m of Array.isArray(record?.toolProcess) ? record.toolProcess : []) {
    if (m && typeof m === "object") out.push(m)
  }
  if (str(record?.finalResponse)) out.push({ role: "assistant", content: record.finalResponse })
  const state = taskStateText(record?.taskState)
  // 任务状态是机器面（人读线已保留原始过程）——`transient` 只影响人读线落盘，发送前被剥离。
  if (state) out.push({ role: "user", content: state, transient: true })
  return out
}

/** 多条轮记录 → 机读消息数组（`turnRecordMessages` 的批入口）。当前仓库内零调用方：恢复面不再按
 *  `turns` 投影机读线（`docs/core/design/SESSION.md` §2），本符号只作对外导出面保留。 */
export function projectTurns(turns) {
  const out = []
  for (const record of Array.isArray(turns) ? turns : []) out.push(...turnRecordMessages(record))
  return out
}

/**
 * 覆盖条数（压缩当刻算；`cut` = 切割位置 `{ turn, msg }`——它之前那一批会被摘要吞掉）。
 * 判据按结构读：起点 = 旧检查点里的条数（不重算、不缩回）；再加上本次切走的轮元素里**内层非空**的个数
 * （`cut.turn` 之前的轮元素整条移出外层；被切开那一轮不记——宁可多留一轮，不把半轮当整轮）。
 * 不写固定条数：一轮在线上有几条消息由那一轮自己决定。
 */
export function coveredTurnCount(agent, cut) {
  const turns = Array.isArray(agent?._turns) ? agent._turns : []
  const history = Array.isArray(agent?.history) ? agent.history : []
  let covered = normalizeCheckpoint(agent?._compactCheckpoint, turns.length)?.turnsCovered ?? 0
  const end = Number.isInteger(cut?.turn) ? Math.min(cut.turn, history.length) : history.length
  for (let i = covered; i < end; i++) {
    if ((history[i]?.messages?.length ?? 0) > 0) covered += 1
  }
  return Math.min(covered, turns.length)
}

// ────────── 槽键归一（写出与恢复共用） ──────────

/** 槽里 `toolProcess` 的归一（白名单保留该键——§2：存下去的形状读不回来，等于没存）。盘上是用户数据，
 *  本函数不抛：只认消息面字段，坏项丢弃；全丢光 ⇒ `null`（= 键缺，与「已离开保留窗」同义）。 */
function normalizeToolProcess(value) {
  if (!Array.isArray(value)) return null
  const out = []
  for (const m of value) {
    if (!m || typeof m !== "object" || Array.isArray(m)) continue
    if (typeof m.role !== "string" || !m.role) continue
    const copy = { role: m.role }
    if (typeof m.content === "string") copy.content = m.content
    else if (Array.isArray(m.content)) copy.content = m.content
    // 空串是合法的「没有原文」编码（#2647）：是字符串就搬运，含空串。
    if (typeof m.reasoning_content === "string") copy.reasoning_content = m.reasoning_content
    if (typeof m.name === "string") copy.name = m.name
    if (typeof m.tool_call_id === "string") copy.tool_call_id = m.tool_call_id
    if (Array.isArray(m.tool_calls) && m.tool_calls.length > 0) copy.tool_calls = m.tool_calls
    if (typeof m.ts === "number") copy.ts = m.ts
    out.push(copy)
  }
  return out.length > 0 ? out : null
}

/** 槽里的 `turns` 归一（旧槽缺键 ⇒ `[]`；非数组项丢弃——盘上是用户数据，不抛）。 */
export function normalizeSlotTurns(turns) {
  if (!Array.isArray(turns)) return []
  const out = []
  for (const t of turns) {
    if (!t || typeof t !== "object") continue
    const record = {
      userRequest: str(t.userRequest) || null,
      finalResponse: str(t.finalResponse) || null,
      taskState: t.taskState && typeof t.taskState === "object" ? t.taskState : null,
    }
    const toolProcess = normalizeToolProcess(t.toolProcess)
    if (toolProcess) record.toolProcess = toolProcess
    out.push(record)
  }
  return out
}

/** 落槽形态（逐项新建记录：字符串字段逐字拷贝，`taskState` 按引用透传——落盘前只读，
 *  保存之后再改内存记录不是本函数能拦的形）。 */
export function slotTurns(turns) {
  return normalizeSlotTurns(turns)
}

/**
 * 压缩检查点归一（`{ compactionSummary, turnsCovered }`——槽是盘上用户数据，本函数不抛）：两字段齐且合法 ⇒ 新对象；
 * 否则 `null`（= 「本会话还没压过」，与键缺同义）。`turnsCovered` 夹在当前轮记录条数内——
 * 盘上被改坏的大数不得让覆盖条数越过真实的那一段（越界 = 把没压过的轮当成已压）。
 * 旧键 `note` 装回时也认一次（写侧只写新键）：不认它，已压缩的旧槽重开时会读成 `null`，压缩摘要静默丢掉。
 * 同一张槽键表里 `pendingReminders` 已有同款先例。
 */
export function normalizeCheckpoint(value, turnsLen = Number.MAX_SAFE_INTEGER) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const compactionSummary = str(value.compactionSummary ?? value.note)
  if (!compactionSummary) return null
  if (!Number.isInteger(value.turnsCovered) || value.turnsCovered < 0) return null
  return { compactionSummary, turnsCovered: Math.min(value.turnsCovered, Math.max(0, turnsLen)) }
}


// ────────────────────────────── agent 面装配 ──────────────────────────────

function logsPathOrNull() {
  try { return todayLogPath() } catch { return null }
}

/**
 * 登记完成轮（`runAgent` 的 finally：`finalizeAgentTurn` 成功返回之后才调）。
 * 不登记 ⇒ 下一轮起点不碰该轮（ContinueError 续跑 ∥ 中止 ∥ 异常不登记 ∥ 不清理）。
 *
 * 本轮原始段 = 外层最后一个轮元素的内层（§1.1：在途轮就是它，不用下标账）：回合收尾注入的异步结果
 * 只进待发队、不上线，故它们不会混进本轮的记录面。
 *
 * 工具段两步（`CONTEXT-COMPACTION.md` §1.1 ∥ §1.2）都在这里做一次：
 *  ① 切片 + 两道预算（单条字符 ∥ 单轮 token），结果写进记录——只落在记录副本上，不改线上原文；
 *  ② 本轮的记录把窗口外最旧那一轮挤出保留窗：删它记录上的 `toolProcess` 键（只影响记录面），
 *     并把它自己内层里的调用组删掉（`retireTurnToolProcess`）。
 * 被删掉的量记在**触发它的这一轮**的任务状态上（`folded`，低于 `FOLD_HINT_TOKENS` 不出现）。
 */
export function registerCompletedTurn(agent, { finalResponse = null, status = "completed" } = {}) {
  const ledger = agent?._turnLedger
  if (!ledger) return null
  const history = Array.isArray(agent.history) ? agent.history : []
  const segment = Array.isArray(history.at(-1)?.messages) ? history.at(-1).messages : []
  const tool = toolProcessOf(segment)
  if (!Array.isArray(agent._turns)) agent._turns = []
  // 保留窗外的目标轮（§1「轮记录与嵌套线并存」）：两个数组各自按下标取，同一条规则不用同一个下标。
  // 轮记录侧 = 推入本记录之后它就落在窗宽之外（`_turns.length − N`）。
  // 机读线侧按自己的长度取 = `history.length − 1 − N`：压缩把被摘要覆盖的轮元素整条移出外层，
  // `history` 此后比 `_turns` 短 k 项，沿用轮记录侧的下标会落到偏晚 k 轮的位置（k ≤ N 时正落在保留窗内）。
  // 越界即 `null`：窗宽 0（全部保留）时两处都越界，一道闸给出「一条不删」——`expiring` 为 null 时
  // 下面的清理整段不执行，`expiringTurn` 那一刻指向在途轮，绝不能单独授人以柄。
  const keep = toolProcessWindow(agent)
  const expiringList = []
  if (keep > 0) {
    const turnsCutoff = agent._turns.length - keep
    for (let i = 0; i <= turnsCutoff; i++) {
      const t = agent._turns[i]
      if (t && Array.isArray(t.toolProcess) && t.toolProcess.length > 0) expiringList.push(t)
    }
  }
  const record = buildTurnRecord(ledger, {
    finalResponse,
    status,
    goal: agent.goal ?? null,
    tasks: Array.isArray(agent.tasks) ? agent.tasks : [],
    touchedFiles: Array.isArray(agent._touchedFiles) ? agent._touchedFiles : [],
    // 设计/需求文档根（调用方注入：`facts.docRoots` 是唯一入口，本档不自读 manifest）——
    // 未注入 ⇒ `changedDocs` 不出现（`changedDocsOf` 的 null 支）。
    docRoots: Array.isArray(agent._docRoots) ? agent._docRoots : [],
    cwd: agent.cwd ?? null,
    // 槽文件（可回查位置）：绑定记录存储时由存储持槽路径；未绑定（模式 F / 测试）不带。
    slotFile: agent._recordStore?.slotFile ?? null,
    batchDoc: agent._batchDoc ?? null,
    logsPath: logsPathOrNull(),
    toolProcess: tool.messages ?? [],
    folded: foldHintOf(tool.lost, ...expiringList.map((t) => toolProcessLostOf(t))),
  })
  agent._turns.push(record)
  agent._turnLedger = null
  if (keep > 0) {
    for (const t of expiringList) delete t.toolProcess
    const histCutoff = history.length - 1 - keep
    for (let i = 0; i <= histCutoff; i++) {
      if (history[i]) retireTurnToolProcess(agent, history[i])
    }
  }
  return record
}

/**
 * 离开保留窗那一轮的工具过程从它自己的内层删掉（`CONTEXT-COMPACTION.md` §1.1）：
 * `assistant(tool_calls)` 与按 `tool_call_id` 配对的 `tool` 结果删掉，该轮其余消息原对象、原顺序、原文本。
 * 混合消息（文本 + `tool_calls`）就地换成 `{ role, content }`，文本逐字不变（content 是多模态 part 数组时原样保留），
 * 思考模式族的 `reasoning_content` 随文本原样留下——它是 provider 要求回传的回声字段，丢掉会让这条
 * 「无回声的 assistant 紧邻另一条 assistant」的形在 DeepSeek 族思考模式被拒（`context-echo.mjs` D-CC18）。
 * 来源标记 `originProvider` 与 `reasoning_content` 同处保留（`docs/core/design/AGENT-LOOP.md` §5.5.4 存行、§5.5.5）：换新对象时丢标记，
 * 这条消息就绕过了来源判据，而保留窗外的旧轮恰是最该被隔离的那一段。
 * 线上唯一一处对象被替换的地方。
 * 半可定位：调用已不在内层而结果还在 ⇒ 结果照删；只有调用而结果不在 ⇒ 调用照删。
 * 内层没有调用组 ⇒ 不删、不改线、不留痕：没有可删的项就是没有可删的项（§1.1 ∥ 验收 9）。
 * 真删了东西 ⇒ 收了尾按身份重定 `_usageAt` / `_lastPromptTokens`（§3.1：结构编辑之后不重定，
 * 实测支就会拿旧位置切新线）。
 */
function retireTurnToolProcess(agent, turn) {
  const messages = Array.isArray(turn?.messages) ? turn.messages : []
  if (messages.length === 0) return
  let hasCallGroup = false
  let hasToolMsg = false
  for (const m of messages) {
    if (isCallGroupStart(m)) hasCallGroup = true
    else if (m?.role === "tool") hasToolMsg = true
  }
  if (!hasCallGroup && !hasToolMsg) return
  const before = flattenHistory(agent.history)
  const measuredEnd = agent?._usageAt ? flatIndexOf(agent.history, agent._usageAt) : before.length
  const removed = []
  const replacedFrom = []
  const replacedTo = []
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]
    if (!m || typeof m !== "object") continue
    if (m.role === "tool") {
      // 半可定位：本轮已离开保留窗，无论其对应 assistant(tool_calls) 是否仍在内层，tool 结果一律清理。
      removed.push(m)
      messages.splice(i, 1)
      continue
    }
    if (!isCallGroupStart(m)) continue
    // 文本逐字留下（string 原样；多模态 part 数组原样）：调用块是清理对象，回复不是
    const text = typeof m.content === "string" ? m.content : ""
    const parts = !text && Array.isArray(m.content) && m.content.length > 0 ? m.content : null
    if (text.length > 0 || parts) {
      const next = { role: "assistant", content: parts ?? text }
      if (typeof m.reasoning_content === "string") next.reasoning_content = m.reasoning_content
      // 来源标记与 `reasoning_content` 同处保留（AGENT-LOOP.md §5.5.4 存行、§5.5.5）：留下回声却丢标记，这条消息就绕过了来源判据，
      // 而保留窗外的旧轮恰是最该被隔离的那一段。
      if (typeof m.originProvider === "string" && m.originProvider) next.originProvider = m.originProvider
      messages[i] = next
      replacedFrom.push(m)
      replacedTo.push(next)
    } else {
      removed.push(m)
      messages.splice(i, 1)
    }
  }
  if (removed.length > 0 || replacedFrom.length > 0) {
    rebaseMeasured(agent, estimateTokens([...removed, ...replacedFrom]), estimateTokens(replacedTo), { before, measuredEnd })
  }
}
