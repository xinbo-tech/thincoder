/**
 * chat-compact.mjs — 与核取核运行面（`agent/ADMIN-AGENT.md` §17.3 ∥ KD-SV-137；server-core-unification 批——台账 #1239）：
 * A1 工具轮回灌形（核 `model-specs.mjs` `assistantEchoMessage`——回声族携 `reasoning_content` **原文**：握着原文就逐字带上、
 * 不问模式；没有原文且本轮是思考模式 ⇒ 抛错，由调用点按「模型错误」收场；没有原文且有效非思考模式 ⇒ 合规省键；
 * 非回声族零字段；`tool_calls[].extra_content` 在场才带；`chat.mjs` ∥ `run.mjs` 两 face 共用）∥ A2 历史修复（核
 * `agent/helpers.mjs` `repairHistory`——断链 pair 修复成对；**常态输入原样**）∥ A3 上下文压缩（核 `context.mjs`
 * `compressIfNeeded`——阈值触发 ⇒ 标记行落库适配；摘要失败当次即由核走确定性丢弃，见下「失败链」）。
 *
 * 接法（§17.1——沿既有先例：动载 + 缓存 ∥ 注入口 ∥ 缺核降级）：核件**动载**（`import()`——ESM 模块缓存即缓存，失败缓存零重试）；
 * 单元测试档经注入口（`coreSpecs` ∥ `coreHelpers` ∥ `coreCompact`——仓内直引真件）；缺核 ⇒ 该面**退中性**（回灌形回落自建
 * 〔零回声〕∥ 修复跳过 ∥ 压缩跳过）——**回合不阻断**（一面一条警告）。核件原文复用（不收窄 schema、不二次包装——KD-SV-113）。
 * 压缩垫片（§17.3 A3.2）＝ `{ history, provider, config: { traces: { enabled: false } }, cwd, tasks: [] }`——**专用垫片**，
 * 勿与 env 垫片混用；`tasks: []` = `applyCompression` 读 `agent.tasks.length` 的注入面（服务面零任务重注入）。
 * 阈值口径 = **核 `resolveCompactThreshold` 现算**（与客户端同源，服务端不自持）：值 = `resolveCompactThreshold(undefined, provider, settings).value`，
 * provider = 会话档位已绑的那一份（`mode` 入参 ⇒ `bindProviderContextPolicy` 副本）——有效窗口 = `min(模型窗口, 档位上限)`，
 * 与客户端状态行 ∥ 压缩线同一个窗口。`mode` 缺位（旧行 ∥ 未设）⇒ 不绑，按 normal 档缺省表算。
 * 不读客户端的 `agent.compactThreshold`：服务端配置面没有那一项，且那个数是按客户端窗口派生的。
 * 落库单源 = 压缩标记行（`role="user"` ∥ `data.kind="compaction"` ∥ `data.covers=[seq首, seq尾]` ∥ 内容 = 压缩产物文本）——
 * 回放面解析 = `chat-store.mjs`（覆盖区间以标记行代；嵌套标记自然消解）；**原行不删**（审计面原文留存）。
 * 覆盖区间 = 压缩前后差分求（首变点 ⇒ 尾重合段前沿——`applyCompression` 实读口径：head ＋ 压缩摘要〔＋占位 ∥ 并入尾首相邻助手〕＋ tail；
 * 「重合」按对象同一性 ∨ 并入形（`尾首.content` ⊆ `原.content` 尾段 ∥ 原内容空 ⇒ 并入副本调用面逐值同）判）。
 * 失败链 = 垫片 `_compressFailures` 进程内计数（0 起）：成功 ⇒ 清 ∥ 失败 ⇒ ＋1（只进日志与 stats 读数——
 * 降级不由计数触发：核在摘要失败当次就走确定性丢弃，见 `CONTEXT-COMPACTION.md` §5.1 第 ⑥ 步）；
 * 中断（`AbortError` ∥ signal 已中止）⇒ 零计数跳过（回合环自收尾）。
 * 缩减路径（核 `shrinkOversized`——`_lastCompressInfo` 缺席）⇒ 机器线已缩（逐回合瞬态）但零摘要产物 ⇒ **零标记**（回放面零动）。
 */
/** 压缩标记行判别值（`data.kind`——落库形单源；回放解析 = `chat-store.mjs` `compactionCoversOf`）。 */
export const COMPACTION_KIND = "compaction"

let coreSpecsCache = null // A1 懒载缓存（`assistantEchoMessage` ∥ `specForModel`）
let coreSpecsError = null // A1 装载失败缓存（零重试）
let coreHelpersCache = null // A2 懒载缓存（`repairHistory`）
let coreHelpersError = null
let coreCompactCache = null // A3 懒载缓存（`compressIfNeeded` ∥ `compressFallback`）
let coreCompactError = null
let corePolicyCache = null // A3 阈值面懒载缓存（`resolveCompactThreshold`）
let corePolicyError = null
const warnedFaces = new Set() // 缺核警告旗（一面一条——沿 `noteEnvToolsDegraded` 先例）

/** 缺核退化警告（一面一条——模块级旗）；出 = 本条是否发出。`error` = 失败因（携进日志——免「真核 API 漂移」与「未装载」不可辨）。 */
export function noteCoreFaceDegraded(log = null, face = "compact", error = null) {
  if (warnedFaces.has(face)) return false
  warnedFaces.add(face)
  log?.warn?.("chat_core_face_missing", {
    face,
    cause: error === null ? null : String(error?.message ?? error),
    message: `取核面不可用（${face}）：@thincoder/core 未装载——该面退中性（回合不阻断；生产镜像内核为声明依赖）`,
  })
  return true
}

/** 成员级形校验（缺函数 ⇒ 按缺核处置——防「可加载但导出漂移」把回合炸出降级链；沿 `chat-env-tools.mjs` `missing` 先例）。 */
function assertCoreFace(mod, names, face) {
  const missing = names.filter((name) => typeof mod?.[name] !== "function")
  if (missing.length > 0) throw new Error(`取核面形不符（${face}）：缺 ${missing.join(" ∥ ")}——按缺核处置`)
}

/** A1 核件装载（动载 + 缓存，失败缓存零重试；沿 `run.mjs` `loadCoreChat` 先例）：`assistantEchoMessage` ∥ `specForModel`
 *  ∥ `isThinkingRequest`（后者住 `think-off.mjs`——有效思考模式的单点所有者，本档不复制判据）。 */
export async function loadCoreSpecs({ coreSpecs = null } = {}) {
  // 注入口与动载面同一形状要求：缺一件就是缺核（回落自建形），不是「先过再用时炸」。
  if (coreSpecs !== null) {
    assertCoreFace(coreSpecs, ["assistantEchoMessage", "specForModel", "isThinkingRequest"], "model-specs(注入)")
    return coreSpecs
  }
  if (coreSpecsCache !== null) return coreSpecsCache
  if (coreSpecsError !== null) throw coreSpecsError
  try {
    const mod = await import("@thincoder/core/model-specs.mjs")
    assertCoreFace(mod, ["assistantEchoMessage", "specForModel"], "model-specs")
    const off = await import("@thincoder/core/think-off.mjs")
    assertCoreFace(off, ["isThinkingRequest"], "think-off")
    coreSpecsCache = Object.freeze({ assistantEchoMessage: mod.assistantEchoMessage, specForModel: mod.specForModel, isThinkingRequest: off.isThinkingRequest })
    return coreSpecsCache
  } catch (e) {
    coreSpecsError = e
    throw e
  }
}

/** A2 核件装载（`agent/helpers.mjs`——`repairHistory`；同上一档先例）。 */
export async function loadCoreHelpers({ coreHelpers = null } = {}) {
  if (coreHelpers !== null) return coreHelpers
  if (coreHelpersCache !== null) return coreHelpersCache
  if (coreHelpersError !== null) throw coreHelpersError
  try {
    const mod = await import("@thincoder/core/agent/helpers.mjs")
    assertCoreFace(mod, ["repairHistory"], "agent/helpers")
    coreHelpersCache = mod
    return coreHelpersCache
  } catch (e) {
    coreHelpersError = e
    throw e
  }
}

/** A3 核件装载（`context.mjs`——压缩三件；同上一档先例）。 */
export async function loadCoreCompact({ coreCompact = null } = {}) {
  if (coreCompact !== null) return coreCompact
  if (coreCompactCache !== null) return coreCompactCache
  if (coreCompactError !== null) throw coreCompactError
  try {
    const mod = await import("@thincoder/core/context.mjs")
    assertCoreFace(mod, ["compressIfNeeded", "compressFallback"], "context")
    coreCompactCache = Object.freeze({
      compressIfNeeded: mod.compressIfNeeded,
      compressFallback: mod.compressFallback,
    })
    return coreCompactCache
  } catch (e) {
    coreCompactError = e
    throw e
  }
}

/** A3 阈值面核件装载（`config.mjs`——压缩线入口；同上一档先例）。服务端不自持阈值常量：
 *  它的线由核 `resolveCompactThreshold` 现算，与客户端同一份算式、同一个函数。
 *  档位（§2.1 ∥ §2.2.2）：会话档位由 `agent_chats.mode`（v27）随回合传入，经核 `bindProviderContextPolicy`
 *  落到 provider 副本上——有效窗口因此与客户端同值（不绑 ⇒ 三档一条线）。 */
export async function loadCorePolicy({ corePolicy = null } = {}) {
  if (corePolicy !== null) return corePolicy
  if (corePolicyCache !== null) return corePolicyCache
  if (corePolicyError !== null) throw corePolicyError
  try {
    const mod = await import("@thincoder/core/config.mjs")
    assertCoreFace(mod, ["resolveCompactThreshold", "bindProviderContextPolicy"], "config")
    corePolicyCache = Object.freeze({
      resolveCompactThreshold: mod.resolveCompactThreshold,
      bindProviderContextPolicy: mod.bindProviderContextPolicy,
    })
    return corePolicyCache
  } catch (e) {
    corePolicyError = e
    throw e
  }
}

/** 上游真名 ⇒ 核规格（§17.3 A1；缺核 ∥ 缺名 ⇒ `null`——回灌形回落自建，回合不阻断）。 */
export async function specOfUpstream(model, { coreSpecs = null, log = null } = {}) {
  if (typeof model !== "string" || model === "") return null
  try {
    const specs = await loadCoreSpecs({ coreSpecs })
    return specs.specForModel(model)
  } catch (e) {
    noteCoreFaceDegraded(log, "specs", e)
    return null
  }
}

/** 对外标识 ⇒ 上游真名（§11.4 解析单源——别名反查 `providers.mjs`/KD-SV-59）⇒ 核规格；不可解 ⇒ `null`。 */
export async function specOfRef({ db, ref, coreSpecs = null, log = null } = {}) {
  let upstream = null
  try {
    const { providerAliasIndex } = await import("../gateway/providers.mjs")
    upstream = providerAliasIndex(db).lookup(String(ref ?? ""))?.model ?? null
  } catch (e) {
    noteCoreFaceDegraded(log, "specs", e)
    return null
  }
  return specOfUpstream(upstream, { coreSpecs, log })
}

/**
 * A1 工具轮回灌形（§17.3——核件构造）：回声族（`reasoningEcho:"required"`——deepseek/kimi/mimo）携 `reasoning_content`
 * **原文**（握着原文就逐字带上，不问模式；没有原文且思考模式才抛错——见下）∥ 非回声族零字段；`extra_content` 在场才带。`toolCalls` = `[{ id, name, arguments, extraContent? }]`
 * （`arguments` = 上文串——面侧截断/掩蔽口径自持；chat 面 2026-10-14 起传**掩蔽原文**〔`argsFullOf`——评审 #122 随正〕、run 面传原文）。
 * 出 = `{ message, data }`：`message` = 回灌消息（核件构造；缺核 ⇒ **自建形回落**——零回声零签名字段不添，
 * `content` 空文本归 `null` 与核件同式）；`data` = 落库附加形（`{ toolCalls: [{ id, name, args, extraContent? }], reasoning? }`——
 * 回放逐值重建面：`reasoning` 键在场 ⇔ 消息携 `reasoning_content` **且它是原文**——空串不写键）。
 *
 * `spec` = `chat.mjs` 事先解出的 `assistantSpec`，可为 `null`（名字不可解 ∥ 缺核 ⇒ 未声明族：不带该键、不抛错）。
 * `modelParams` = `chat.mjs` 传的 `modelExit.modelParams ?? null`（模型语义参数面；`null` 只表示没有 off 证据，不判成非思考）。
 * 第三参由 `isThinkingRequest(modelParams, spec)` 算出（核面同件，本函数不重算模式）。三支结果：
 * ① `required` 族握着非空原文 ⇒ 逐字带上，不问模式；
 * ② `required` 族没有非空原文且思考模式 ⇒ 构造点的报错**原样抛出**（不并进缺核回落），由调用点按既有「模型错误」
 *    终态收场——省键静默会让下一次带 `tools` 的请求照旧 400（机制正文 = `docs/core/design/AGENT-LOOP.md` §5.4）；
 * ③ `required` 族没有非空原文且有效非思考模式 ⇒ 不带该键、不抛错（需求 `docs/core/requirements/AGENT-LOOP.md` §7）。
 */
export async function assistantTurnOf({ text = "", toolCalls = [], reasoning = null, spec = null, modelParams, coreSpecs = null, log = null } = {}) {
  // `modelParams` 无默认值：缺实参是调用方的错，不替它补默认（显式 `null` 合法——没有 off 证据的那一档）。
  if (modelParams === undefined) throw new Error("assistantTurnOf: modelParams is required — 传模型语义参数面（没有时传 null），本函数不替调用方补默认")
  const calls = (Array.isArray(toolCalls) ? toolCalls : []).map((call) => ({
    id: call.id,
    name: call.name,
    args: typeof call.arguments === "string" ? call.arguments : call.arguments === undefined || call.arguments === null ? "{}" : String(call.arguments),
    ...(call.extraContent ? { extraContent: call.extraContent } : {}), // 假值按「不在场」归一（与核件真值判同式——三面一致：现场 ∥ 落库 ∥ 回放）
  }))
  const selfBuilt = () => ({
    role: "assistant",
    content: text || null,
    tool_calls: calls.map((call) => ({
      id: call.id,
      type: "function",
      function: { name: call.name, arguments: call.args },
      ...(call.extraContent ? { extra_content: call.extraContent } : {}),
    })),
  })
  // 结构守卫：`calls` 为空 ⇒ 纯文本轮（不带 `tool_calls` 键、不构造回声、不抛错）。构造点对空 `toolCalls`
  // 是入口报错（工具轮消息没有工具调用是调用方的错），两者兼容靠这一支——它在构造点之前的调用方侧分支，
  // 不是对构造点行为的第二套判据。唯一调用点 `chat.mjs` 在 `toolCalls.length === 0` 处提前返回，本支不可达。
  if (calls.length === 0) return { message: { role: "assistant", content: text || null }, data: { toolCalls: calls } }
  let specs = null
  try {
    specs = await loadCoreSpecs({ coreSpecs })
  } catch (e) {
    noteCoreFaceDegraded(log, "specs", e)
  }
  if (specs === null) return { message: selfBuilt(), data: { toolCalls: calls } } // 缺核 ⇒ 自建形（回合不阻断）
  // 模式在构造点之外算一次（单点 = `isThinkingRequest`）：取核面缺这一件是装配错误，不是「核件运行期抛 ⇒ 自建形回落」那一档。
  const thinkingMode = specs.isThinkingRequest(modelParams, spec)
  let message
  try {
    message = specs.assistantEchoMessage(
      {
        content: text,
        reasoning,
        toolCalls: calls.map((call) => ({
          id: call.id,
          name: call.name,
          arguments: call.args,
          ...(call.extraContent ? { extra_content: call.extraContent } : {}),
        })),
      },
      spec,
      thinkingMode,
    )
  } catch (e) {
    noteCoreFaceDegraded(log, "specs", e) // 核件运行期抛（非回声族）⇒ 自建形回落（缺核降级同轨——回合不阻断）
    return { message: selfBuilt(), data: { toolCalls: calls } }
  }
  return {
    message,
    data: { toolCalls: calls, ...("reasoning_content" in message ? { reasoning: message.reasoning_content } : {}) },
  }
}

/** A2 历史修复（§17.3——核 `repairHistory`：断链 `tool_calls` 修复成对 ∥ 孤儿 `tool` 行剔除；常态输入原样返回同一数组）。
 *  缺核 ⇒ 原样（回合不阻断）。 */
export async function repairTurnHistory(messages, { coreHelpers = null, log = null } = {}) {
  try {
    const helpers = await loadCoreHelpers({ coreHelpers })
    return helpers.repairHistory(messages)
  } catch (e) {
    noteCoreFaceDegraded(log, "helpers", e)
    return messages
  }
}

/** 前向对齐（§17.3 A3 覆盖映射）：`entries`（回放条目——`{ message, seq, covers }`）↔ `messages`（修复后数组；
 *  对象同一性保持）⇒ 逐消息 `{ seq, covers }` ∥ `null`（修复注入的合成行无库行——覆盖映射跳过）。 */
function alignProvenance(entries, messages) {
  const out = []
  let e = 0
  for (const message of messages) {
    let k = e
    while (k < entries.length && entries[k].message !== message) k++
    if (k < entries.length) {
      out.push({ seq: entries[k].seq ?? null, covers: entries[k].covers ?? null })
      e = k + 1
    } else {
      out.push(null)
    }
  }
  return out
}

/** 覆盖区间差分（首变点 ⇒ 尾重合段前沿）；「重合」= 对象同一性 ∨ 并入形（尾首助手被压缩占位前缀并入——`原.content` 为其尾段 ∥ 原内容空 ⇒ 并入副本调用面逐值同）。 */
function diffRangeOf(before, after) {
  const suffixMatch = (oldMessage, newMessage) => {
    if (oldMessage === newMessage) return true
    if (oldMessage?.role !== "assistant" || newMessage?.role !== "assistant") return false
    if (typeof newMessage.content !== "string") return false
    const oldContent = typeof oldMessage.content === "string" ? oldMessage.content : ""
    if (oldContent !== "") return newMessage.content.endsWith(oldContent)
    // 空/缺内容并入形（核 `withPlaceholderPrefix`——空内容 ⇒ 占位符单独成形，内容无从比对）：结构判（调用面逐值同）
    return Array.isArray(oldMessage.tool_calls) && oldMessage.tool_calls.length > 0 &&
      JSON.stringify(oldMessage.tool_calls) === JSON.stringify(newMessage.tool_calls ?? null)
  }
  let i0 = 0
  while (i0 < before.length && i0 < after.length && before[i0] === after[i0]) i0++
  if (i0 === before.length && i0 === after.length) return null // 零差分（正常不可达——压缩必有变）
  let j = 0
  while (j < before.length - i0 && j < after.length - i0 && suffixMatch(before[before.length - 1 - j], after[after.length - 1 - j])) j++
  return { i0, i1: before.length - j }
}

/**
 * A3 压缩（§17.3——回合起跑段：本轮消息与投递落库后、模型调用前）：阈值触发 ⇒ 压缩（摘要调用经垫片 provider——同一出口，
 * `usage` 行可归因）⇒ 覆盖区间差分求 ⇒ 出标记面（`covers` + `compactionSummary`）。`entries`/`history` 同序（修复注入的合成行经前向对齐补 `null`）；
 * `provider` = loopback 描述子（缺位 ⇒ 跳过——回合不阻断）；`pad` = 会话垫片（`_compressFailures` 计数挂面）；
 * `settings` = 核配置面（服务端配置面**没有** `agent` 段 ∥ `modelContext` ⇒ 读不到时核回落 `DEFAULTS` 档位上限表；
 * `coreCompact` ∥ `corePolicy` = 核件注入口（单测直引真件）；压缩线 = 核 `resolveCompactThreshold` 现算（无 `threshold` 参数）。
 * 出 = `{ history, mode, compactionSummary, covers, shrunk, skipped }`：`covers`/`compactionSummary` 非空 ⇒ 调用侧落标记行（落库单源——`appendMessage`）。
 */
export async function compactTurnHistory({
  entries = [],
  history = [],
  provider = null,
  mode = null,
  settings = null,
  systemPrompt = null,
  tools = null,
  signal,
  cwd,
  coreCompact = null,
  log = null,
  pad = null,
  chatId = null,
  corePolicy = null,
} = {}) {
  const skip = (reason) => ({ history, mode: null, compactionSummary: null, covers: null, shrunk: false, skipped: reason })
  if (provider === null || provider === undefined) return skip("no_provider")
  let core
  try {
    core = await loadCoreCompact({ coreCompact })
  } catch (e) {
    noteCoreFaceDegraded(log, "compact", e)
    return skip("core_missing")
  }
  const provenance = alignProvenance(entries, history) // 压缩前算定（压缩后数组重建）
  const before = [...history]
  // 会话档位（v27）：档位落到 provider **副本**上（不改调用方那份）⇒ 有效窗口 = `min(模型窗口, 档位上限)`。
  // 不绑的话垫片的 `config` 没有 `agent` 段，三档的线一模一样（本档要闭的就是这条缝）。
  let policy
  try {
    policy = await loadCorePolicy({ corePolicy })
  } catch (e) {
    noteCoreFaceDegraded(log, "compact", e)
    return skip("core_missing")
  }
  const scoped = mode === null || mode === undefined ? provider : policy.bindProviderContextPolicy({ ...provider }, { agent: { mode } })
  const compactPad = {
    history,
    provider: scoped,
    config: { traces: { enabled: false } }, // 轨迹面关（§17.3 A3.2——压缩调用不落 trace）
    cwd,
    tasks: [], // `applyCompression` 读 `agent.tasks.length`（空注入面——零任务重注入）
    _compressFailures: pad?._compressFailures ?? 0, // 失败链（进程内计数——随会话垫片）
    _lastCompressInfo: null, // 复位（区分摘要/降级产物与缩减路径）
  }
  let compressed = false
  // 压缩线 = 核现算（与客户端同源）：服务端不读客户端的 `agent.compactThreshold`——服务端配置面没有那一项，
  // 而那个数是按客户端窗口派生的。窗口 = 档位已绑的那一份（`scoped`）。
  const threshold = policy.resolveCompactThreshold(undefined, scoped, settings).value
  try {
    compressed = await core.compressIfNeeded(
      compactPad,
      threshold,
      { onCompressStart: ({ messages }) => log?.info?.("chat_compact_start", { chatId: Number(chatId), messages }) }, // 压缩链可视面（§17.3 A3.3——观察链，不产帧）
      { systemPrompt, tools },
      signal,
    )
    if (compressed) compactPad._compressFailures = 0
  } catch (e) {
    if (e?.name === "AbortError" || signal?.aborted) {
      if (pad) pad._compressFailures = compactPad._compressFailures
      return skip("aborted") // 中止 ⇒ 零计数（回合环检查点收尾——五终态零新形）
    }
    compactPad._compressFailures = (compactPad._compressFailures ?? 0) + 1
    log?.warn?.("chat_compact_failed", {
      chatId: Number(chatId),
      attempt: compactPad._compressFailures,
      message: e?.message ?? String(e),
    })
  }
  if (pad) pad._compressFailures = compactPad._compressFailures
  if (!compressed) return skip("below_threshold")
  if (compactPad._lastCompressInfo === null) {
    // 缩减路径（核 `shrinkOversized`——重写消息体、无摘要产物）：机器线已缩（逐回合瞬态），零标记（回放面零动）
    return { history: compactPad.history, mode: null, compactionSummary: null, covers: null, shrunk: true, skipped: "shrunk" }
  }
  const after = compactPad.history
  const range = diffRangeOf(before, after)
  if (range === null) return skip("no_diff")
  const compactionSummary = after[range.i0]
  if (compactionSummary?.role !== "user" || typeof compactionSummary.content !== "string") return skip("no_note")
  const covered = new Set()
  for (let i = range.i0; i < range.i1; i++) {
    const prov = provenance[i]
    if (!prov) continue
    if (Number.isInteger(prov.seq)) covered.add(prov.seq)
    if (Array.isArray(prov.covers)) for (let s = prov.covers[0]; s <= prov.covers[1]; s++) covered.add(s) // 嵌套标记（§17.3 A3.4——自然消解）
  }
  const covers = covered.size === 0 ? null : [Math.min(...covered), Math.max(...covered)]
  return { history: after, mode: typeof compactPad._lastCompressInfo.mode === "string" ? compactPad._lastCompressInfo.mode : null, compactionSummary: compactionSummary.content, covers, shrunk: false, skipped: covers === null ? "no_rows" : null }
}
