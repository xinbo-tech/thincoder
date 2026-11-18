/**
 * panel-session-write.mjs — 会话写面（自 `panel-session.mjs` 拆出——VSC 四档结构拆分批
 * 2026-09-18 · 设计 `docs/vsc/design/VSC-DEBT.md` §12.2.4）。
 *
 * 迁出段（逐字搬迁 · 既有注释一并随迁）：槽写装配面 `saveLines`（双线落盘装配 + 字段往返
 * 契约）· 标题写面 `generateTitle`。
 * 留主档（`panel-session.mjs`）= 读面 + 会话操作面：`ensureSlot` / `ensureSlotAsync` / `activeData` /
 * `activeHistory` / `activeLines` / `loadModelPrefs` / `loadSession` / `loadOlder` /
 * `sendHistoryPage` / `newSession` / `deleteSession` / `pushSessions` / `openSessionContent` /
 * `status`。
 *
 * 缝保持（KD-12）：`panel-session.mjs` 按**既有导出名** re-export 本档两件 ⇒ 消费档 import
 * 面零改（`chat-panel.mjs` 静态）。
 *
 *
 *
 * 环 import（同 `panel-messages ↔ panel-session` 先例）：本档反向 import 主档的 `ensureSlot`
 * / `ensureSlotAsync`——两件均**只在本档函数体内**解引用（延迟解引用）⇒ 两模块顶层零跨环读取
 * ——环安全。
 */
import { loadSlot, saveSessionToSlot, slimForDisplay, isLegacyTransient } from "./session-io.mjs"
import { engTokensMergeForSave } from "./session-slot-write.mjs"
// F-W15：@ 引用还原（与产者同档）——标题源文本剥离消费面（恢复面显示剥离留主档）。
import { stripAtRefs } from "./file-refs.mjs"
import { generateTitle as generateSessionTitle } from "./generate-title.mjs"
// D7（2026-09-21）：标题源谓词单源——核 `isRealUserMsg`（角色 user ∧ content 为串 ∧ 非
// `[System reminder:` 前缀）——端壳不再自持 `m.type ?? m.role` 变体。
import { isRealUserMsg } from "@thincoder/core/history-window.mjs"
import { WORK_MODES, normalizeWorkMode } from "@thincoder/core/config-migrate.mjs"
import { _cwd } from "./panel-messages.mjs"
import { ensureSlot, ensureSlotAsync } from "./panel-session.mjs"

// 迁出自 `panel-session.mjs`（同批逐字搬迁——仅随迁件来源变更）。
/** Persist both lines to the active slot + update manifest metadata.
 *  `slotOverride`（会话切换竞态修复，2026-08-28）: 保存目标显式绑定 turn 启动时的 slot——
 *  缺省回退 ensureSlot(panel)（当前活跃）。此前每次取当前 slot，运行中切换会话后
 *  onComplete/abort 的保存会把 A 会话整轮内容写进 B 槽（GitHub #2 "输出写错会话文件"）。 */
export function saveLines(panel, fullHistory, contextHistory, extra = {}, slotOverride) {
  const cwd = _cwd()
  const slot = slotOverride ?? ensureSlot(panel)
  // F-MI7（坑位 §5 第 1 条）：零探测冷路径可返 null（未解析窗口）——短路：**禁 deferred 写**
  // （本函数为同步契约，吞成 Promise 会让调用方丢失写完时序）；`saveSlotData(cwd, null, …)`
  // 会写 `.null` 槽文件——绝不落盘。后台收敛已由 ensureSlot 冷路径触发，内容随后续落点保存。
  if (slot == null) {
    console.warn("[chat-panel] saveLines: slot unresolved — write skipped (background bind kicked)")
    return
  }
  const existing = loadSlot(cwd, slot) ?? {}
  // Field-roundtrip contract (CLI docs/design/ARCHITECTURE.md): slot files are full-overwrite
  // writes, so any field we drop here is lost permanently. Spread ...existing so fields the
  // extension doesn't know about (activeModel, engineering, engDesignToken, ...) round-trip
  // intact, then override only what the extension actually owns.
  // Human line drops transient machine-only injections (editor context, time reminder);
  // the MACHINE line is the nested turn array — injections never sit on it at all (CONTEXT-COMPACTION §1.1),
  // so it is stored element-by-element with only `messages` kept (no filter: an old slot's injected
  // messages come back verbatim, and dropping them would make the restored line differ from the saved one).
  const keepReal = (m) => !m.transient && !isLegacyTransient(m)
  // 机读线逐元素归一（白名单只有 `messages`）。坏形态**抛出**，不静默补空轮：`Array.isArray(turn?.messages)
  //   ? turn.messages : []` 会把一条扁平旧线写成 N 个空轮并落盘覆盖原槽——整条上下文一次性清零且无人报错。
  //   与 `context-push.mjs` 的 `flattenHistory` 同口径（少了几条消息 与 本来就没有 不能同形）。
  const machineLine = (Array.isArray(contextHistory) ? contextHistory : []).map((turn, i) => {
    if (!turn || typeof turn !== "object" || !Array.isArray(turn.messages)) {
      throw new TypeError(`contextHistory element ${i} is not a turn ({ messages: [...] })`)
    }
    return { messages: turn.messages }
  })
  // advisor.guard is session-level (2026-08-29): agentState carries the LIVE guard off the
  // run's agent config, merged over the existing advisor object (provider/model/thinking are
  // config-scoped but round-trip through the slot untouched; a legacy null upgrades to an
  // object). When the run didn't speak (abort/finally saves carry no agentState), the field
  // is preserved verbatim — a session that never expressed a guard preference keeps `null`
  // and reads keep falling back to config.json.
  const existingAdvisor = typeof existing.advisor === "object" && existing.advisor !== null ? existing.advisor : {}
  const advisorOut = extra.advisorGuard !== undefined ? { ...existingAdvisor, guard: extra.advisorGuard } : (existing.advisor ?? null)
  // 三键取值链（2026-10-04 解锁批 · R4）：显式写位（`extra.activeProvider/activeModel`——选定回写径）> 槽在场值
  // （`existing`——防回合起跑印章覆写忙期新选定）> `extra.seed`（回合起跑印章——仅槽缺播种）> 现行兜底；
  // `effort` 经 `...existing` spread 天然保留（零改）。
  const slotProvider = typeof existing.activeProvider === "string" && existing.activeProvider !== "" ? existing.activeProvider : null
  const slotModel = existing.activeModel || null
  const seed = extra.seed ?? null
  const slotMode = normalizeWorkMode(extra.mode !== undefined ? extra.mode : existing.mode)
  saveSessionToSlot(cwd, slot, {
    ...existing,
    version: 2, cwd, updatedAt: Date.now(),
    // D7（2026-09-21 块标题行对齐批——标题链单源）：标题值随本整档 save **单写**（回合尾
    // `finalizeTurn` 把新标题并入 extra——`extra.title` 支；无第二写）；键缺席 ⇒ 槽既有值
    // 保留（abort/finally 等不携标题的保存不得抹掉已生成标题）。
    title: extra.title ?? existing.title ?? "",
    activeProvider: extra.activeProvider ?? slotProvider ?? seed?.activeProvider ?? "",
    // Human line is slimmed for storage (CLI parity — session-io.slimForDisplay):
    // the never-compacted human line carried the bulk of session-file size
    // (tool args JSON / full tool results / base64 images); the machine line
    // below keeps everything byte-identical for the provider.
    history: fullHistory.filter(keepReal).map(slimForDisplay), contextHistory: machineLine,
    // display (the CLI's old WYSIWYG render snapshot) is DEPRECATED — the CLI no
    // longer reads or writes it (restore always rebuilds from history, lazily).
    // Clear it defensively so OLD CLI builds still fall back to history instead
    // of resuming from a stale snapshot missing every VS Code-added message.
    display: [], tasks: extra.tasks ?? existing.tasks ?? [],
    planMode: existing.planMode ?? false,
    // §11.7（2026-09-08）：tasks/goal/pendingInject 会话级三字段随 agentState 回写槽
    // （onComplete {...agentState} spread 携入——CLI `saveSession` 同款）。
    // 键缺席（undefined——abort/finally 保存只带 activeProvider）→ 保留槽值；键在场（干净
    // 完成回合）→ 内存即权威（空态 []/null 如实写——含 goal 工具完成/取消的显式清空）。
    goal: extra.goal !== undefined ? extra.goal : (existing.goal ?? null),
    autoApprove: existing.autoApprove ?? false,
    advisor: advisorOut,
    // mode 是会话唯一权威；合法 mode 落槽即退役旧布尔，无合法 mode 的旧槽仍保留迁移来源。
    mode: slotMode,
    engineering: WORK_MODES.includes(slotMode) ? undefined : existing.engineering,
    // DESIGN-TOKEN-SETTLEMENT D2/D5 (2026-09-08): 单值镜像字段 engDesignToken 已退役——
    // agentState 不再携带（agentState 去镜像），此处不再写该字段（旧槽残留经 ...existing
    // spread 原样往返保留，仅供 setup 一次性迁移读——AC3 运行时零镜像写）。
    // 多槽表 engDesignTokens 合并语义 = D2（engTokensMergeForSave 纯函数）：空态 agentState
    // 保存**不触发清理**。内存空但槽有值（settle 已同步落盘而本回合内存未持有）→ 保留槽值，
    // 不钉 null（AC2）。槽清理只经三触发（consume-design 显式清 /new 空槽 /TTL 过期清）。
    engDesignTokens: engTokensMergeForSave("engDesignTokens" in extra ? extra.engDesignTokens : undefined, existing.engDesignTokens),
    // §6.17.1 链二端面②（估算校准样本跨进程活过重启，与 CLI `saveSession` 的 `fields.estimateSample`
    // 同源）：本函数逐键构造槽对象、无 `...extra` 泛 spread ⇒ 键必须显式接。
    // 键在场（回合内带 agentState 的保存）⇒ 内存即权威：空样本 `null` 照写（与 CLI saveSession 同语义）；
    // 键缺席（五处不携 agentState 的保存：abort / switch-model / suspension / timer-wake 等手里没 agent）
    // ⇒ 保留槽值——写成 undefined 会因 full-overwrite 令键随序列化消失、槽内既有样本被抹。
    // 跨模型的旧样本由核 `restoreTokenSample` 校验③（key 同源）自清。
    estimateSample: extra.estimateSample !== undefined ? extra.estimateSample : (existing.estimateSample ?? null),
     // 轮记录写面（SESSION §2 · CONTEXT-COMPACTION §1.1 · 台账 #2395）：本回合载荷（`agentState.turns`）
     // **覆盖**槽值——不只做 `...existing` 保留：内存里的轮记录是当前权威（本回合完成的轮已在内）。
     // 键缺席（abort / switch-model / timer-wake 等不携 agentState 的保存）⇒ 保留槽值；
     // `agentState` 在核未惰性建立 `_turns` 时返回 `null`（键在场但非数组）⇒ 同样保留，不把槽写空。
     turns: Array.isArray(extra.turns) ? extra.turns : (Array.isArray(existing.turns) ? existing.turns : []),
    pendingInject: extra.pendingInject !== undefined ? extra.pendingInject : (existing.pendingInject ?? existing.pendingReminders ?? []), sessionStart: existing.sessionStart ?? new Date().toISOString(),
    // 2026-09-01 会诊 kimi/qwen 🔴：sessionStart 是 F2 覆盖防护的会话身份——VS Code
    // 此前从不赋值（恒 null）→ diskStart 恒 null → F2 轮转条件永不触发（纯 VS Code
    // 会话无覆盖防护）；更糟：CLI 加载 VS Code 槽时 setup 的 `??=` 打上 CLI 自己的
    // start → 跨端保存必轮转对方现场（F2 自伤，"先占者赢"）。现在 null 时赋一次
    // （与 CLI agent/setup.mjs `_sessionStart ??=` 同语义——同会话两端打点一致，F2 放行）。
    // F-2d (MODEL-400-FIX mirror——CLI applySession `||` 语义)：`??` 不兜空串——extra 带
    // activeModel="" 会把空串钉进槽（双字段恒非空语义下空串 = 无 override）→ 下游克隆缺
    // model 键 → 无 model 请求 → serde 400。`||` 视空串为缺失——回退 existing（槽 model
    // 恒有值/恒缺失——与 CLI F-2d 同防御方向；null/undefined 保留槽值语义不变）；legacy
    // "" 残留槽值在下次保存时归一 null（读侧 slotRef 组装本就 truthy-guard 空串）。
    activeModel: extra.activeModel || slotModel || seed?.activeModel || null,
  })
}

// 迁出自 `panel-session.mjs`（同批逐字搬迁）。
/** D7（2026-09-21 块标题行对齐批——标题链单源 · `docs/core/design/SESSION.md` §6.7）：本函数
 *  **只生成不落盘**（返 title / null——写形 = 随回合尾整档 save 单写，见 `saveLines`）。
 *  源 = 调用方传入的内存人读线消息数组（不再读槽 history）；谓词单源 = 核 `isRealUserMsg`。
 *  触发 = **无标题即尝试**（槽 `title` 在场 ⇒ 短路零触网——与 CLI `ensureSessionTitle` 同判据）；
 *  失败静默（返 null ⇒ 调用方不写 title、save 照常）。 */
export async function generateTitle(panel, slotOverride, messages) {
  try {
    const cwd = _cwd()
    // slotOverride（会话切换竞态修复，2026-08-28）：turn 启动时捕获的槽——标题属于产生
    // 首条消息的那个会话，切走后不得给新会话改名。
    // F-MI7：冷路径 null ⇒ awaited 认领束兜底（本函数 async——标题属产生首条消息的会话）。
    const slot = slotOverride ?? ensureSlot(panel) ?? await ensureSlotAsync(panel)
    const data = loadSlot(cwd, slot)
    if (!data || data.title) return null  // Already titled（等价注：`!data` 分支 = 无槽 ⇒ 亦无 `activeProvider`——两分支今日同判，台账 #187①）
    const firstUser = (messages ?? []).find(isRealUserMsg)
    if (!firstUser) return null
    // Provider comes from persisted session data (written by _saveLines on each turn),
    // not the message (runAgent never stamps provider/model onto history entries).
    // F-W15：标题源文本同接同档剥离（零第二实现）——标题不得由 `[File: …]` 文件正文生成。
    return await generateSessionTitle(stripAtRefs(firstUser.content), data.activeProvider || undefined) || null
  } catch (e) {
    console.error("[chat-panel] generateTitle failed:", e.message)
    return null
  }
}
