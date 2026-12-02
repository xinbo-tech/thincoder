/**
 * session-lifecycle.mjs — 会话生命周期面（init-block 批 · F-MI7 拆分——`session.mjs` 500 行
 * 硬限；各函数语义原样外提，SESSION.md §6.10 D-2 / §6.12 / §6.11 注记随迁）：
 * 本端恢复入口包装（resumeSlot——残留 GC 钩子）/ 槽数据应用（applySession）/ 新建槽
 * （newSession）/ 运行态清空（resetSessionState）/ 槽切换（switchToSlot）/ 占用查询
 * （slotOccupancy）/ 打开态读数（sessionReading——§6.24 只读纯投影，桌面残余批落）/
 * v1 老文件清扫（stripTruncatedToolArgs）。
 *
 * 静态环（与 session-slots.mjs ↔ session.mjs 同形）：本档引 `session.mjs` 的
 * `loadSlotFile`（data 层读留 session.mjs——2026-09-05 §6.10 D-2 拆分点），session.mjs re-export
 * 本档函数保持既有 import 面 —— 函数声明在实例化期已初始化、仅函数体内运行时使用（环安全；
 * 同 session-slots.mjs 头注）。
 *
 * 探测纪律（F-MI7 · SESSION.md §6.2）：本档**零同步 exec 扫描**——`newSession` 走入口一次
 * **异步束**（`probeOwnersAsync` + `ownerState` 三态查表）；`slotOccupancy` = **有界同步例外**
 * （`probeOwnersSync`，每 exec ≤ SYNC_PROBE_MS；探测失败 ⇒ `{ occupied: true, unknown: true }`
 * 保守占位——未知不认领，D-MI10）。
 */

import { existsSync } from "node:fs"
// §6.17：显式键 `agent.compactThreshold` 永不被改写；auto 派生线在读数上现算，本档不缓存它。
import { bindProviderContextPolicy, resolveSessionWorkMode, setConfigWorkMode } from "./config.mjs"
// 槽面判据单源（#841 KD-841-2：槽渠道 key 门 + 模型面序——PROVIDER.md §6.22）。
import { hasKey, resolveChannelModel, resolveProviderPlan } from "./model-ref.mjs"
// 旧线补来源（AGENT-LOOP.md §5.5.4 补行）：槽 `activeProvider` 是非空字符串且与运行态不同时，给无标记的 assistant 消息补会话级来源。
import { fillOriginFromSlot } from "./origin-guard.mjs"

import {
  slotPath, loadManifest, saveManifest, slotDigest, writeSessionFile, getSessionId,
  writeEndMarker, sessionEnd, ownerPid, ownerPids,
  resumeSlot as slotsResumeSlot,
} from "./session-slots.mjs"
import { probeOwnersSync, probeOwnersAsync, ownerState } from "./process-probe.mjs"
// 落点 A 顺手补写（§6.25 判据句 3 · LEDGER-RELIABILITY 批）——判据单源住清单档（与 resumeSlot 同函数）。
import { healDigest, slotMtime } from "./session-slots-manifest.mjs"
// 环 import：见头注（loadSlotFile 属 session.mjs 的 data 层读面）。
import { loadSlotFile } from "./session.mjs"
// 全新槽首物化构造器单源（SLOT-END-PARAM 批 §6.20 判据句 4 写面：「`newSession` 并入」——
// 与 VSC `newSlot` / `loadSlotForWrite` 全新分支同一构造器；环 import 同上，函数体内运行时使用）。
import { newSlotData } from "./session-slot-write.mjs"
import { mergeAdjacentAssistantEchoes, setInject } from "./context.mjs"
// 拍平投影（读数在拍平视图上算，位置在结构上取）：机读线按轮嵌套后，外层条数是轮数。
import { flattenHistory, normalizeMachineLine, setSessionHead } from "./context-push.mjs"
// 机读线装回（SESSION.md §2）：槽里的 `contextHistory` 就是那条线，逐条原样装回——不从 `turns` 重拼、
// 不从 `history` 补；本档只用归一面回填 `agent._turns`，并把压缩检查点播种回 agent。
import { normalizeCheckpoint, normalizeSlotTurns } from "./agent/turn-projection.mjs"
// 打开态读数公式（§6.24 判据句 2——与 CLI 状态行 / VSC 同一实现点的投影；零新公式，只组合）。
import { historyPercent, restoreTokenSample, sampleRatio } from "./token-window.mjs"
import { scheduleSessionGC } from "./session-gc.mjs"
import { restoreEngTokens, tokenExpired } from "./token-ttl.mjs"
// 槽事件（docs/core/design/SESSION-OBSERVABILITY.md §3.1）：`slot:new` 走核日志单一通道。
import { logEvent } from "./log.mjs"
import { clearPlanMode } from "./agent-tools/plan.mjs"
import { bindRecordStore, unbindRecordStore, RECORD_WINDOW_MESSAGES } from "./session-store.mjs"
// 会话级档位（§6.21 判据句 4）判据单源：off 形族（`think-off.mjs`）+ 逐模型枚举
// （`model-specs.mjs`）——两叶档（零 import）⇒ 不新增环，核内零第二份族别表。
import { specForModel } from "./model-specs.mjs"
import { thinkOffShape, thinkOffPath } from "./think-off.mjs"

/** 恢复决策包装（SESSION.md §6.12 启动钩子，2026-09-06）：本端恢复入口触发一次残留 GC——
 *  scheduleSessionGC 内部**启动窗外延迟拍**（`GC_PASS_DELAY_MS` = 3s）+ 每进程每前缀去重，
 *  **异步非阻塞**启动路径（N4；§6.17 D-SE39）；**async**（F-MI7——调用面必须 await）。
 *  `opts.end`（§6.20 判据句 2——显式端参 > 进程端名）：本端记录端名透传（端壳经绑定转口
 *  传本端常量；缺省 = 进程端名 ⇒ CLI 全调用点零改）。 */
export async function resumeSlot(cwd, { end = sessionEnd() } = {}) {
  scheduleSessionGC(cwd)
  return slotsResumeSlot(cwd, { end })
}

/** slimForDisplay 截断的 arguments 以 U+2026（…）结尾——不是合法 JSON 的完整值。
 *  v1 老文件回退播种机器线时置为 {}（合法空参数），防止半截 \\uXXXX 毒化发送载荷（会诊 F6）。 */
function stripTruncatedToolArgs(m) {
  if (m?.role !== "assistant" || !Array.isArray(m.tool_calls)) return m
  let changed = false
  const tool_calls = m.tool_calls.map((tc) => {
    const args = tc?.function?.arguments
    if (typeof args === "string" && args.endsWith("…")) {
      changed = true
      return { ...tc, function: { ...tc.function, arguments: "{}" } }
    }
    return tc
  })
  return changed ? { ...m, tool_calls } : m
}

/**
 * 压缩状态恢复播种（SESSION.md §2「恢复也把压缩状态播种回 agent」）：机读线整条装回之后，压缩检查点仍随槽
 * 回来——它决定下一回合压缩的起点与降级报告里的 `discardedTurns` 读数。
 *  - `agent._compactCheckpoint` = 槽里的 `compactCheckpoint`；键缺 ∥ 形态坏 ⇒ 不设（与「本会话还没压过」同义）；
 *  - 保留窗起点与覆盖条数不播种：两者都按外层轮元素结构现读（`SESSION.md` §2），
 *    线与字段一起装回就够——盘上只有消息的文本，没有身份；不重建任何运行期账。
 * 播种的键缺失等同没有：不报错，也不回写槽。
 * @param {object} agent
 * @param {object} data — 槽数据
 */
function seedCompressionState(agent, data) {
  // 轮记录只解析一次：`agent._turns` 已在 `applySession` 里归一过，夹取与读同一个数组。
  const turns = Array.isArray(agent?._turns) ? agent._turns : normalizeSlotTurns(data?.turns)
  // 压缩摘要跟压缩成果一起回来（§1「压缩摘要的位置」：写 `_compactCheckpoint.compactionSummary` 的同时
  // 写进 `_inject` 的 `compaction-summary` 格）。只播检查点而不播种压缩摘要，重开后的首条请求就少了那条
  // 「前面已被摘要」的框定：压缩成果能活过重启（槽里装的是线）而它在请求里的位置丢了。
  // 落 A 段 `compaction-summary` 格，装配时排在对话之前（唯一一格提前），不落槽、不进机读线。
  agent._compactCheckpoint = normalizeCheckpoint(data?.compactCheckpoint, turns.length)
}

/**
 * 槽里的机读线两形态归一（设计档 §1.1「槽与迁移」）：
 *  - 已是嵌套轮（某个元素带 `messages` 数组）⇒ 逐元素归一，白名单只有 `messages`——**按原样装回，不筛不丢**；
 *  - 扁平消息数组（本批之前的槽）⇒ 按消息上的 `turn` 分组重建轮元素，随后删掉该字段；
 *    没有 `turn` 的那批旧注入跟前面那一轮同轮、原样留下（不筛、不丢弃、不重建）。
 * 空 ∥ 非数组 ⇒ 空数组（「槽里没有机读线」与「空机读线」在调用方同形）。
 */
function normalizeContextHistory(raw) {
  // 单源 = `context-push.mjs` 的 `normalizeMachineLine`（端侧 `thincoder-vscode/src/agent/setup.mjs` 同一实现）。
  return normalizeMachineLine(raw)
}

/**
 * 待发队（B 段）随槽回填：新键 `pendingInject`；旧键 `pendingReminders` 认一次——旧槽里那是纯字符串条目，
 * 这里升级为消息 `{ role: "user", content }`（条目形只有一个：待发队里装的都是消息）。
 * 非对象、非法形状的元素丢弃（队列是发送面的载体，坏条目送上去就是一个 provider 400）。
 */
function normalizePendingInject(raw) {
  const list = Array.isArray(raw) ? raw : []
  return list
    .map((m) => (typeof m === "string" ? { role: "user", content: m } : m))
    .filter((m) => m && typeof m === "object" && !Array.isArray(m))
}

/** Apply loaded session data onto an agent object; returns `{ switched, droppedDesignTokens }`
 *  （`switched` = 运行态渠道是否被切——原布尔值；`droppedDesignTokens` = 离开本会话的未过期
 *  设计凭证数，设计档 §3.2）。2026-08-31 会诊 F1：清空 _slot/_slotMtime 缓存——切换后下次保存重新认领。
 *
 *  MODEL-MERGE-SESSION（F-4）applySession 重写为两支 + 删旧支（评审 #7/#9 措辞——防
 *  "三支"误读）：
 *  ① 槽 provider 存在 → provider/model 按槽值设（模型链 = 槽模型 → `defaultModel` 属本渠道 ⇒ 其模型段；
 *     两档皆无 ⇒ `null`——2026-10-09 清除批：原 `providers[].model` 回落退场；`defaultModel` 经
 *     `resolveProviderPlan` 参与模型面；显式键 `compactThreshold` 零改写——派生线在读数上现算，不缓存）；
 *  ② 槽 provider 没了 → D-S3 保留——静默保持现状（config 有效则有效——两方都无效由调用侧
 *     复验 validateProvider 弹重选）。
 *  删旧支："activeModel==null 清 stale override 回渠道默认"——前提 = 渠道默认字段——已随
 *  三旧层删除消失——双字段恒非空故不可能触发（评审 #7）。 */
export function applySession(agent, data, opts = {}) {
  // 机读线语义（历史注释保留）：data.history = FULL 未压缩记录（人读线）；data.contextHistory = 机读线本身
  // ——装回的只有它（保留压缩收益——从完整 history 重建会塞回中间过程——实测 prompt 膨胀 283%）。
  // v1 老文件（无 contextHistory ∥ 空数组）回退播种，剥离被 slimForDisplay 截断的
  // tool_calls.arguments（… 结尾 → 置 {}——截断可劈断 \\uXXXX 产生 400 毒载荷）。length > 0 才
  // 当机读线（contextHistory: [] 是"无机读线"而非空机器线——空机器线静默丢全部上下文）。
  agent.config ??= {} // ACP test mocks may omit config; be defensive like the ??= below
  const full = Array.isArray(data.history) ? data.history : []
  // SESSION.md §6.11（2026-09-08——F2/F3）：`_processRestartPending` 不在这里清——由启动路径
  // （bin/thincoder.mjs）设、`prepareRun` 发句清（N6——信号独立：切槽不报进程重启）。
  // 机读线两形态归一（设计档 §1.1「槽与迁移」）：已是嵌套轮 ⇒ 逐元素归一（白名单 `messages`，按原样装回、
  // 不筛不丢）；扁平旧槽 ⇒ 按消息上的 `turn` 重组轮，随后删字段（无 `turn` 的旧注入跟前面那一轮同轮）。
  const ch = normalizeContextHistory(data.contextHistory)
  // 恢复权威顺序（SESSION.md §2 单点定义，两步）：`contextHistory` 非空 ⇒ 机读线 = 它，逐条原样装回
  // （不从 `turns` 重拼、不从 `history` 补）；否则由 `history` 播种（包成一个轮元素，旧语义逐条不动）。
  // `sessionReading` 走同一顺序（同档末）。
  const fallbackLine = ch.length > 0 ? ch : [{ messages: full.map(stripTruncatedToolArgs) }]
  // D-CC19 恢复面回声归并（CONTEXT-COMPACTION §6.10 #8）：已落盘机读线原样装回会复活
  // D-CC18 病态形态（无 reasoning_content 的 assistant 紧邻 assistant ⇒ 首请求 400）——
  // 线定下后、装线前逐轮归并（调用与结果同轮，配对不跳轮界；干净输入返回同一引用——零拷贝零回归）。
  // 空串 `reasoning_content` 是合法的「没有原文」编码（#2647）：装回线原样保留，不清账。
  const machineMerged = fallbackLine.map((turn) => ({ messages: mergeAdjacentAssistantEchoes(turn.messages) }))
  // 绑定态（opts.slot 在场）：人读线 = 记录存储尾窗（下方绑定块填充）——不复制全量 JSON 数组
  agent._fullHistory = opts.slot != null ? [] : [...full]
  agent.history = machineMerged
  // 轮记录随槽回填（SESSION §2）：跨轮清理按「第 k 个轮元素」与这份数组的下标对应，重启前后同一套判据；
  // 归零活动轮的两件临时载体——上一进程的中止 ∥ 未完成轮不得跟过来。旧槽无 `turns` ⇒ 空数组，
  // 机读线仍按上面的回退线走（旧槽零回归）。
  agent._turns = normalizeSlotTurns(data.turns)
  // 压缩状态随槽播种（`compactCheckpoint` 播回；保留窗起点与覆盖条数不播种——按外层结构现读）。
  seedCompressionState(agent, data)
  agent._turnLedger = null
  agent.title = data.title ?? ""
  agent.tasks = data.tasks ?? []
  agent.planMode = data.planMode ?? false
  agent.autoApprove = data.autoApprove ?? false
  agent.goal = data.goal ?? null
  agent._pendingInject = normalizePendingInject(data.pendingInject ?? data.pendingReminders)
  // 注入三段里**不随槽走**的两段：B 段整段来自槽（上面一行），A 段格位与 C 段累积是「当前状态」，
  // 由本会话的写入方按格写——切槽（`/session N` ∥ ACP 换槽）时上一个会话的压缩摘要 ∥ 任务表 ∥
  // 工作状态块 ∥ 技能块 ∥ 会话头块不得跟着进新会话的请求。新会话（`resetSessionState`）同一处置。
  agent._inject = []
  agent._retained = []
  setSessionHead(agent, "")
  // 清场之后只播种**这个槽自己**的压缩摘要（不是上一个会话遗留的那份——上面已清）：重开一个压过的会话，
  // 首条请求仍带着「前面已被摘要」的框定，否则模型看到的是从中间开始的对话。
  if (agent._compactCheckpoint?.compactionSummary) {
    setInject(agent, "compaction-summary", agent._compactCheckpoint.compactionSummary)
  }
  agent._sessionStart = data.sessionStart ?? null
  // R16 token 字段恢复（过期过滤——见 token-ttl.mjs restoreEngTokens）；返回值 = 离开集计数（§3.2）
  const restored = restoreEngTokens(agent, data)
  // The slot's valid mode is authoritative; a legacy slot's engineering boolean is migrated on read,
  // and a slot with neither field restores normal — config `agent.mode` is never a restore authority
  // (SESSION.md §8, CONFIG.md §5.4).
  setConfigWorkMode(agent.config, resolveSessionWorkMode(data))
  // 槽档刚落进 config，运行时 provider 的派生视图（`mode` ∥ `contextCaps`）必须同拍跟上：下面槽 provider
  // 可用时分支①会重绑自己的拷贝，不可用时 provider 仍是装配期那一份——不重绑它，窗口与压缩线会按上一个
  // 档位算（`/config` 与状态行报两个数）。两处重绑同一对函数，不另写第二份判据。
  bindProviderContextPolicy(agent.provider, agent.config)
  // ENG-PLAN-EXCLUSION（FR31 ③ / KD10——恢复点①·CLI `applySession`）：工程模式 ⇒ planMode 恒
  // false（内存位 + 未注入的 plan 提示语）——防「工程纪律 × plan 只读」半状态随槽恢复复活。
  // **槽不就地回写**：内存值在下一次 `saveSession` 随 `planMode` 字段自然收正（`session.mjs`）。
  if (agent.config?.agent?.engineering === true) clearPlanMode(agent)
  if (data.advisor) {
    agent.config.advisor = { ...data.advisor }
  }
  // Reset stall/compaction state on session switch
  agent._compressFailures = 0
  agent._verifyRetries = 0
  agent._verifyPassed = false
  agent._slot = null // 粘性缓存清空——切换后重新认领（F1b）
  agent._slotMtime = null
  // 会话级档位携带（§6.21 判据句 5——保存面的一半）：值 = 本槽 `effort` **原样**携带（表外 /
  // 不可 off 的原值不静默改写——写面归一只在 `setSlotPrefs`）；缺键（老槽）⇒ `undefined` ⇒
  // `saveSession` 不落该键（禁回填——同 `createdBy` 先例；键在而值为 `null` ⇒ 原样携 `null`）。
  agent._slotEffort = Object.hasOwn(data, "effort") ? (data.effort ?? null) : undefined
  // ── 记录存储绑定（TUI-OOM-ROOTCAUSE · SESSION.md §6.14 绑定与对账 / 追加时点）──
  // opts.slot 在场（启动恢复 / 非占用的 /session 切换 / ACP 钉槽）→ 绑定（身份核验 + 对账 +
  // 窗口）——人读线 = store.tail(200)；未传（模式 F：被他人活进程占用的槽 / 测试 / ACP fork）
  // → 解绑——人读线维持全量数组（D-SE26 模式 F 零回归）。
  if (opts.slot != null) {
    const store = bindRecordStore(agent, {
      slotFile: slotPath(agent.cwd, opts.slot),
      identity: data.sessionStart ?? null,
      baseHistory: full,
    })
    agent._fullHistory = store.tail(RECORD_WINDOW_MESSAGES)
  } else {
    unbindRecordStore(agent)
  }
  // ── MODEL-MERGE-SESSION 恢复（F-4——两支；#841：槽面判据单源 = 统一解析第 1 步）──
  // 槽渠道（`activeProvider` 在册 ∧ 持 key）⇒ 槽值设；槽无 key ∥ 不在册 ⇒ 跳过（落 config 链——
  // 不把不可运行渠道钉进运行态；**跳过不写槽**——原槽值保留（D-S3 / KD-841-2））。判定 + 模型面
  // 同源 = `resolveProviderPlan`（PROVIDER.md §6.22——零第二判据）。
  const slotPlan = resolveProviderPlan({
    providers: agent.providers,
    defaultModel: agent.config?.defaultModel,
    slot: { provider: data.activeProvider ?? null, model: data.activeModel ?? null },
  })
  if (slotPlan.source === "slot") {
    const slotProvider = agent.providers?.find((pr) => pr.name === slotPlan.channel)
    // ① 槽 provider 存在 → 按槽值设（不看 config）：双字段恒非空。
    //    模型面序（#841）：槽模型 → `defaultModel` 属本渠道 ⇒ 其模型段；两档皆无 ⇒ `null`（不落
    //    model 键——下游沿既有「model 缺失」处置；渠道单值模型退场——2026-10-09 清除批）。
    //    F-2d（MODEL-400-FIX）径保留：空串 / 非串槽模型同样兜（#638 非串 = 未登记）——slotPlan.model
    //    已按同归一出值（单源，无第二判据）。
    const prevName = agent.activeProvider
    const prevModel = agent.activeModel ?? null
    const slotModel = slotPlan.model
    const switched = prevName !== slotProvider.name || prevModel !== slotModel
    agent.activeProvider = slotProvider.name
    agent.activeModel = slotModel
    agent.provider = { ...slotProvider }
    // 派生视图（CONTEXT-COMPACTION.md §2.1 档位上限）：这一行是拷贝，档位与档位上限表随拷贝重绑；槽的 mode 上一行刚由 setConfigWorkMode 落进 config。
    bindProviderContextPolicy(agent.provider, agent.config)
    if (slotModel) agent.provider.model = slotModel
    // 会话级档位施加（§6.21 判据句 4——在模型合并支之后，以**合并后**的 `provider.model` 判 spec；
    // 三端共用本施加面）：`"off"` 记号 ⇒ 该模型有 off 路径才设关思考形（effort 族该形为 `null`
    // ⇒ 另置 `reasoningEffort: "none"`——§16.4 载荷门，单源 = `think-off.mjs`）；枚举字面 ⇒ 直置；
    // `null` / 缺键 / 表外串 ⇒ 不动（边界表第 1–3 行：老槽零行为变更，表外不静默改写）。
    if (data.effort != null) {
      // 非串 model（外端脏载 / 手工档）按未登记归一——本块不因类型脏载抛（同 `resolveEffortPatch` 口径）
      const spec = specForModel(typeof agent.provider.model === "string" ? agent.provider.model : "")
      // 2026-12-03 批（台账 #133）：槽的 effort 恢复写**设置层会话视图**（`agent.modelParams`）——
      // 不再是 `agent.provider` 上的字段（用户裁定「不应该有任何 provider 级别的模型参数」）。
      agent.modelParams ??= {}
      if (data.effort === "off") {
        if (thinkOffPath(spec)) {
          const shape = thinkOffShape(spec)
          agent.modelParams.thinking = shape
          if (shape === null) agent.modelParams.reasoningEffort = "none"
        }
      } else if (spec?.reasoningEffortEnum?.includes(data.effort)) {
        agent.modelParams.reasoningEffort = data.effort
      }
    }
    // §6.17.1 链二读面：估算校准样本随槽恢复——上行刚把 `provider` 按槽值落定，key 同源校验才有意义
    // （四条校验在 `restoreTokenSample`：形状 / est 版本 / key 同源 / 比值下界；不合格 ⇒ 未校准档）。比值下界
    // 取 `token-window.mjs` 的 `TOKEN_RATIO_MIN`——不在这里写死数值（2026-12-03 由 1 放开，见 §3）。
    restoreTokenSample(agent, data.estimateSample, agent.provider)
    // 旧线补来源（AGENT-LOOP.md §5.5.4 补行 · 槽渠道解析之后、机读线装回之后）：槽 `activeProvider` 是非空字符串且与运行态
    // `agent.provider.name` 不同时，给无标记的 assistant 消息补会话级来源；空串与缺键（无会话级证据）一律不补。补来源是尽力而为，
    // 不承诺逐条正确；这只限制跨来源字段隔离，缺回声退轮不读来源，旧会话完整历史仍由 §5.5.5 承接。
    agent.history = fillOriginFromSlot(agent.history, {
      slotProvider: data.activeProvider ?? null,
      runtimeProviderName: agent.provider?.name,
    })
    return { switched, droppedDesignTokens: restored.droppedDesignTokens }
  }
  // ② 槽无 key ∥ 不在册 → D-S3 保留——静默保持现状（落 config 链：config 统一解析产物已是
  //    `agent.provider`；不报错不纠正——两方都无效由调用侧复验 validateProvider 弹重选）
  // §6.17.1 链二读面（B 支出口同 A 支）：样本照旧随槽恢复（provider = config 链产物，key 同源校验照做）
  restoreTokenSample(agent, data.estimateSample, agent.provider)
  // 旧线补来源（B 支，判据同 A 支 · AGENT-LOOP.md §5.5.4 补行）：槽渠道没被采用（无 key / 不在册）时，槽 `activeProvider` 仍可能是写下这段历史的那个 provider；
  // 只有它是非空字符串且与运行态 `agent.provider.name` 不同时才补，空串与缺键一律不补。
  agent.history = fillOriginFromSlot(agent.history, {
    slotProvider: data.activeProvider ?? null,
    runtimeProviderName: agent.provider?.name,
  })
  return { switched: false, droppedDesignTokens: restored.droppedDesignTokens }
}

/**
 * Create a new session slot: allocate a free slot number,
 * write an empty session, and mark it as the active slot.
 * No limit on the number of sessions.
 * **async**（F-MI7：入口一次异步束——探测不阻塞事件循环；调用面必须 await）。
 * `opts.releaseStale`（F-CR1 · SESSION.md §6.5 / §6.16）：**调用面 opt-in**——CLI `/new` 传
 * （`cmd-new.mjs`），释放本进程残留认领（保留集 = {新槽}）；ACP 四点不传（多会话多认领属其
 * 设计——F-CR3 零回归）。
 */
export async function newSession(cwd, opts = {}) {
  const m = loadManifest(cwd)

  // 2026-09-01 advisor 🔵：先清理死主条目（与 ensureActive 分支2 语义一致）——否则
  // "死主 + 文件缺失"的空槽（m.slots 有条目、无文件、属主已死）永不复用，槽号持续
  // 增长。死主且无文件 = 该会话从未落盘（进程死了没保存），条目可安全删除回收。
  // 2026-09-01 会诊 deepseek/glm 🟡：清理必须经 deletions 显式落盘——saveManifest 条目级
  // 合并会把磁盘死条目从 fresh 复活回写，仅传 m 等于没删（VS Code newSlot 已修，CLI 对称）。
  // F-MI7：判活来自**入口一次异步束**（零自有 exec / 零逐 pid exec）；判据查表——
  // unknown（探测失败 / 缺行）⇒ 保守保留条目（D-MI10）。
  const mySessionId = getSessionId()
  const bundle = await probeOwnersAsync(ownerPids(m, mySessionId))
  const deadSlots = []
  for (const [s, owner] of Object.entries(m.slotSessions ?? {})) {
    if (!owner || owner === mySessionId) continue
    if (ownerState(ownerPid(owner), bundle) !== "dead") continue
    delete m.slotSessions[s]
    if (!existsSync(slotPath(cwd, Number(s)))) delete m.slots[s]
    deadSlots.push(s)
  }

  // Find next available slot number — 2026-08-31 会诊 deepseek 🟡：不能只看 manifest
  // 条目（丢失更新可能让条目消失而文件仍在）——复用该号会直接覆写真实会话
  // （F2 防护不覆盖 newSession 的空数据直写）。
  // 2026-08-31 advisor round2 🟡：同时跳过"已被另一活进程认领但尚未落盘"的号
  // （slotSessions 有条目、slots 无条目、文件不存在）——否则双进程会认领同一号。
  // F-MI7：活 / 未知属主 ⇒ 视为已占（跳号——保守），判据同查束。
  const liveClaimed = (n) => {
    const owner = m.slotSessions?.[n]
    if (!owner || owner === mySessionId) return false
    return ownerState(ownerPid(owner), bundle) !== "dead"
  }
  let slot = 1
  while (m.slots[slot] || existsSync(slotPath(cwd, slot)) || liveClaimed(slot)) slot++

  // Write empty session — 2026-09-01 advisor 🔵：补 contextHistory/planMode 字段与
  // VS Code newSlot 对齐（SESSION.md §6.3 v2 格式双端一致；两端读侧均有兜底，功能等价）。
  // SLOT-END-PARAM 批（§6.20 判据句 4 写面）：改用首物化构造器单源 `newSlotData(cwd)`
  // （原字面逐字同形——并入后随其带创建端 = 本端名）。
  const data = newSlotData(cwd, opts.mode)
  writeSessionFile(slotPath(cwd, slot), data)
  // 摘要 `ts` 地板入参（#503 同族随动——保存面写后取 mtime；`slotMtime` 读失败 ⇒ null ⇒ 裸墙钟）
  m.slots[slot] = slotDigest(data, slotMtime(cwd, slot))
  const prevSlot = Number.isInteger(m.active) ? m.active : null // 覆盖前 active（无则 null）
  m.active = slot
  // 2026-08-31 advisor round1 🟡：与 ensureActive 认领模型一致——立即记录新 slot 所有权，
  // 否则 /new 后到首次保存之间并发方（VS Code/另一 CLI）会把新 active 槽当"空闲可恢复"
  // 认领 → 双进程写同一槽（F2 轮转互旋）。
  m.slotSessions ??= {}
  m.slotSessions[slot] = mySessionId
  // 2026-09-01 会诊三家 🟡：显式翻 active 的调用点传 setActive（saveManifest 默认保留
  // 磁盘 fresh.active，避免把并发方刚翻的指针回滚）
  // 2026-09-01 会诊 deepseek/glm 🟡：deletions 过滤掉本调用刚重新认领的槽（防删掉自己的
  // 新属主）——与 ensureActive deadParam / VS Code newSlot 同型。
  const deletions = deadSlots.length
    ? {
        slotSessions: deadSlots.filter((s) => m.slotSessions[s] !== mySessionId),
        slots: deadSlots.filter((s) => !m.slots[s]),
      }
    : null
  // F-CR1 认领释放（SESSION.md §6.5 / §6.16 公式代入）：保留集 = {新槽}——与既有死主
  // deletions 合流（同一一次 saveManifest；落盘判据见核 `saveManifest`）。
  saveManifest(cwd, m, deletions, opts.releaseStale ? { setActive: true, release: [slot] } : { setActive: true })
  // 2026-09-05 §6.10 D-4：/new 落点写本端记录（显式切换跟随——T-M8）
  writeEndMarker(cwd, slot)
  // 槽事件（设计档 §3.1）：落定后一行——字段闭集，不带标题 / 路径。
  logEvent("slot:new", { slot, prevSlot, reason: "new-session" })
  return slot
}

/** 清空会话运行态（/new 用，2026-08-31 会诊 F3）：_fullHistory/title/_sessionStart 等
 *  全部会话级状态 + 一次性注入标志必须全清——否则新会话首次落盘把旧会话完整人类线 +
 *  旧标题写进新槽（实锤 .19/.3 双副本）；注入标志不清则 /new 后新会话永不注入
 *  OS/cwd reminder（2026-09-01 会诊 glm 🟡）。autoApprove 是用户偏好，跨会话保留（有意）。
 *  返回 `{ droppedDesignTokens }`（设计档 §3.2）——重建 Map 前数一遍的未过期凭证数。 */
export function resetSessionState(agent) {
  agent._fullHistory = []
  agent.history = []
  agent.title = ""
  agent.tasks = []
  agent._sessionStart = null
  // 设计档 §3.2（R2）：重建 Map 前数一遍「未过期」条目——返回值 = 端壳报明口径（离开集）
  let droppedDesignTokens = 0
  if (agent._engDesignTokens instanceof Map) {
    for (const t of agent._engDesignTokens.values()) {
      if (!(typeof t === "string" && tokenExpired(t))) droppedDesignTokens++
    }
  }
  // DESIGN-TOKEN-SETTLEMENT D3（2026-09-08）：单值镜像 `_engDesignToken` 退役——不再维护
  agent._engDesignTokens = new Map() // multi-design slots die with the session (2026-09-01 fix #2)
  agent._compressFailures = 0
  agent._verifyRetries = 0
  agent._verifyPassed = undefined
  // 轮记录面（SESSION §2）：新会话无轮记录、无活动账本、无跨轮清理的坐标——旧会话的
  // 轮记录不得跟新槽走（否则首回合的覆盖账会把上一会话的轮算进来）；压缩状态同理：新会话没压过，
  // 旧检查点跟过去会让首回合的机读线被当成「已被摘要覆盖」。
  agent._turns = []
  agent._compactCheckpoint = null
  agent._turnLedger = null
  agent._lastPromptTokens = null
  agent._usageAt = null
  agent._usageFixedBase = null
  // §6.17 估算自校准：新会话无样本（比 = 1）——跨会话不继承旧模型的估算偏差
  agent._tok = null
  agent._tokRatio = 1
  agent.planMode = false
  agent.goal = null
  agent._pendingInject = []
  agent._inject = []
  agent._retained = []
  agent._slot = null
  agent._slotMtime = null
  agent._slotEffort = null // 新会话无档位（§6.21 判据句 5：全新槽规范形 = `effort: null`）
  // 会话头块随新会话清空（与 `_inject` ∥ `_retained` 同组：旧会话的环境文本不带进新会话；
  // run 起点会重建一份）——写入口仍只有 `setSessionHead` 一个（设计 §1.1「写入面」），不就地写字段。
  setSessionHead(agent, "")
  // §6.11（2026-09-08）：/new 或切槽清零启动句标志——它不跨会话复活
  agent._processRestartPending = false
  agent._lastEngState = false
  // /new 或切换：记录存储解绑（新槽由 cmd-new / 首保存补绑重新挂载——§6.14 绑定与对账）
  unbindRecordStore(agent)
  return { droppedDesignTokens }
}

/** Switch the manifest active pointer to a slot. Returns the slot's session data
 *  (null if the slot doesn't exist / can't be read). 2026-08-31 会诊 deepseek 🔴：
 *  原实现经 loadSession → activeSlot 有认领副作用——目标槽被活进程占用时 ensureActive
 *  分支 3 会把 active 拨到新空槽并读回 null + 劫持对方指针。现改为 loadSlotFile 直接读
 *  （无认领副作用）；目标槽空闲则一并认领、被另一活进程占用则不认领（slotOccupancy——
 *  下次保存经 activeSlot 自然 fork 到新槽）；只改 manifest 指针（setActive 意图）。
 *  2026-09-01 会诊三家 🟡：saveManifest 条目级合并 + setActive（不把并发方刚翻的指针回滚）。 */
export function switchToSlot(cwd, slot, { end = sessionEnd() } = {}) {
  const m = loadManifest(cwd)
  // §6.22 判据句 4（SESSION-LIST-DISK 批）：准入 = 盘面文件存在 ∨ manifest 有条目——盘上独有槽
  // 可切；旧分支逐字保留（有条目无文件 ⇒ 读槽返 null 同今日）。
  if (!m.slots[slot] && !existsSync(slotPath(cwd, slot))) return null
  const data = loadSlotFile(cwd, slot)
  if (!data) return null
  // 落点 A（§6.25 判据句 3）：数据已在手 ⇒ 摘要顺手补写——随本次 saveManifest 落（**零额外读 /
  // 零额外写**；新鲜条目不写——幂等，§6.25 谓词单源 `healNeeded`）。
  healDigest(m, slot, data, slotMtime(cwd, slot))
  m.active = slot
  const occ = slotOccupancy(cwd, slot)
  if (!occ.occupied) {
    m.slotSessions ??= {}
    m.slotSessions[slot] = getSessionId()
  }
  // F-CR1 认领释放（SESSION.md §6.5 / §6.16 公式代入）：保留集 = 未占 ⇒ {目标}；**被占 ⇒ 空**
  // （不认领目标 + 旧认领一并释放——下次保存经 `allocateFresh` fork，既有语义）。核受占 =
  // 切换成立（D-SE33：指针 / 记录按 D-6 / D-4 落点——fork 面依赖指针翻至目标槽）。
  saveManifest(cwd, m, null, { setActive: true, release: occ.occupied ? [] : [slot] })
  // 2026-09-05 §6.10 D-4：/session N 跟随"最后查看的槽"（成功切换才写）；§6.20 判据句 2：
  // 写点端名随动（显式端参 > 进程端名——端壳经绑定转口传本端常量）
  writeEndMarker(cwd, slot, end)
  return data
}

/** 目标槽是否被另一活进程占用（2026-09-01 会诊/advisor 🟡）：排除本进程属主——
 *  /session 重选当前槽不误报；同进程双会话防护由 ACP sameProcessPinned 承担。
 *  F-MI7（**有界同步例外**——D-MI14 登记）：零探测早退（无属主 / 本进程属主）；冷路径单 pid
 *  **同步束**（每 exec ≤ SYNC_PROBE_MS）；探测失败 ⇒ 未知 ⇒ `{ occupied: true, unknown: true }`
 *  （保守占位——未知不认领，D-MI10）。 */
export function slotOccupancy(cwd, slot) {
  const m = loadManifest(cwd)
  const owner = m.slotSessions?.[slot]
  if (!owner) return { occupied: false }
  if (owner === getSessionId()) return { occupied: false }
  const pid = ownerPid(owner)
  if (!pid) return { occupied: false }
  const st = ownerState(pid, probeOwnersSync([pid]))
  if (st === "alive") return { occupied: true, owner }
  if (st === "unknown") return { occupied: true, unknown: true, owner }
  return { occupied: false }
}

/** 打开态读数（SESSION.md §6.24 · 桌面残余批——恢复态播种的读数**单源**）：槽数据 ⇒ 状态行上下文
 *  读数百分数（整数）。与 `applySession` 后读数**同源同式**（四事同判——组合既有件，零新公式）：
 *  ① 线选 = `contextHistory` 非空取之（同 applySession 恢复权威顺序；两形态归一后逐条就是装回的那条线），
 *     否则 `history` 经 `stripTruncatedToolArgs` 回退（同 applySession）；
 *  ② 回声归并 = `mergeAdjacentAssistantEchoes`（同 applySession 装线前一步）；
 *  ③ 渠道合并 = `providers` 命中 `data.activeProvider` ⇒ 槽模型（串值 `activeModel`；非串 ∕ 空串 = 未登记
 *     ⇒ 落链）∥ 无槽模型 ⇒ 现行模型链回落（`defaultModel` 属本渠道 ⇒ 其模型段；两档皆无 ⇒ `null`——
 *     `resolveChannelModel`，2026-10-09 清除批：渠道单值模型退场，零静默回落）；未命中 ⇒ `fallback`
 *     （支 ②「静默保持现状」的装配口径 = `loadConfig().provider`）；
 *  ④ 档位闸 = `bindProviderContextPolicy` 绑在**合并后那张拷贝**上（入参对象零改写）：档位取槽 `mode`、
 *     上限表取 `caps`（缺参 ⇒ DEFAULTS 那张表）。打开态分母与恢复后的状态行因此是同一个有效窗口
 *     `min(模型窗口, 槽档上限)`（§2.1，2026-11-28 用户裁决）；
 *  ⑤ 公式 = 核 `historyPercent`（= `historyReading` 的 `pct` 薄转口；与 CLI ∥ VSC 同一实现点的投影）；
 *     第三参 = 槽样本经 `sampleRatio` 取的校准比；第四参 `settings` = `{ agent: { contextCaps: caps }, modelContext }`
 *     （模型窗口声明住设置层顶层——2026-12-03 批，不挂 provider）。
 *  **零副作用**：`data` / `providers` / `fallback` / `defaultModel` / `caps` / `modelContext` 皆入参（不读盘、不写盘、不改任何进程态）；
 *  `data` 非对象 ⇒ `0`（与空历史同值——「非正 ⇒ 零节点」显示门归端侧，沿 `historyPercent` 空历史口径）。 */
export function sessionReading(data, { providers, fallback, defaultModel, caps, modelContext } = {}) {
  if (data === null || typeof data !== "object") return 0
  const full = Array.isArray(data.history) ? data.history : []
  const ch = normalizeContextHistory(data.contextHistory)
  const fallbackLine = ch.length > 0 ? ch : [{ messages: full.map(stripTruncatedToolArgs) }]
  // 与 `applySession` 同尺（SESSION §2 恢复权威顺序）：打开态读的就是装回的那条线；
  // 读数在拍平视图上算（外层条数是轮数，不是消息数）；归并与空串清账同 `applySession` 一趟。
  const line = flattenHistory(fallbackLine.map((turn) => ({ messages: mergeAdjacentAssistantEchoes(turn.messages) })))
  const entry = data.activeProvider ? providers?.find((pr) => pr.name === data.activeProvider && hasKey(pr)) : null
  // #638：非串 ∕ 空串 `activeModel` 归一（与 applySession 模型合并支 ① 同判）——脏值不达 `historyPercent`；
  // 未登记 ⇒ 落现行模型链（`defaultModel` 属本渠段 ∥ `null`——渠道单值退场，2026-10-09 清除批）。
  const slotModel = (typeof data.activeModel === "string" && data.activeModel) ? data.activeModel : null
  const base = entry
    ? { ...entry, model: slotModel ?? resolveChannelModel(entry, defaultModel ?? null) }
    : fallback
  // 档位闸（④）：打开态分母与恢复后的状态行是同一个有效窗口 `min(模型窗口, 槽档上限)`。
  // 绑在合并后那张拷贝上——`bindProviderContextPolicy` 改的是传入对象，入参（`providers` 表 / `fallback`）一个字节不动。
  const provider = base && typeof base === "object"
    ? bindProviderContextPolicy({ ...base }, { agent: { mode: resolveSessionWorkMode(data), contextCaps: caps } })
    : base
  return historyPercent(line, provider, sampleRatio(data.estimateSample, provider), { agent: { contextCaps: caps }, modelContext })
}
